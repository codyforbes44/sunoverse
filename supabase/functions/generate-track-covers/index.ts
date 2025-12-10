import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Supabase credentials not configured");
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    const body = await req.json();
    const { trackId, batchSize = 5 } = body;

    // Get tracks that need cover images
    let query = supabase
      .from("suno_tracks")
      .select("id, title, style, tags, creator_name")
      .eq("status", "completed");

    if (trackId) {
      // Generate for specific track
      query = query.eq("id", trackId);
    } else {
      // Get tracks with placeholder or invalid image URLs
      query = query.or("image_url.is.null,image_url.like.%cdn.suno.ai%");
    }

    const { data: tracks, error: fetchError } = await query.limit(batchSize);

    if (fetchError) {
      console.error("Error fetching tracks:", fetchError);
      throw new Error("Failed to fetch tracks");
    }

    if (!tracks || tracks.length === 0) {
      return new Response(
        JSON.stringify({ message: "No tracks need cover generation", processed: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log(`Processing ${tracks.length} tracks for cover generation`);
    const results: { trackId: string; success: boolean; error?: string }[] = [];

    for (const track of tracks) {
      try {
        // Build a creative prompt based on track metadata
        const genre = track.style || "electronic";
        const tags = track.tags?.slice(0, 3).join(", ") || "music, creative";
        const title = track.title || "Untitled";
        
        const imagePrompt = `Create an album cover art for a ${genre} music track titled "${title}". Style: ${tags}. Make it visually striking with vibrant colors, abstract patterns, and a modern aesthetic. The image should be square format, suitable as album artwork. Ultra high resolution, professional quality.`;

        console.log(`Generating cover for track ${track.id}: ${title}`);

        // Call Lovable AI to generate image
        const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash-image-preview",
            messages: [
              {
                role: "user",
                content: imagePrompt,
              },
            ],
            modalities: ["image", "text"],
          }),
        });

        if (!aiResponse.ok) {
          const errorText = await aiResponse.text();
          console.error(`AI API error for track ${track.id}:`, aiResponse.status, errorText);
          
          if (aiResponse.status === 429) {
            results.push({ trackId: track.id, success: false, error: "Rate limited" });
            continue;
          }
          if (aiResponse.status === 402) {
            results.push({ trackId: track.id, success: false, error: "Payment required" });
            continue;
          }
          
          results.push({ trackId: track.id, success: false, error: `AI error: ${aiResponse.status}` });
          continue;
        }

        const aiData = await aiResponse.json();
        const imageData = aiData.choices?.[0]?.message?.images?.[0]?.image_url?.url;

        if (!imageData || !imageData.startsWith("data:image")) {
          console.error(`No image data returned for track ${track.id}`);
          results.push({ trackId: track.id, success: false, error: "No image generated" });
          continue;
        }

        // Extract base64 data and content type
        const matches = imageData.match(/^data:image\/(\w+);base64,(.+)$/);
        if (!matches) {
          results.push({ trackId: track.id, success: false, error: "Invalid image format" });
          continue;
        }

        const imageFormat = matches[1];
        const base64Data = matches[2];
        const imageBuffer = Uint8Array.from(atob(base64Data), c => c.charCodeAt(0));

        // Upload to Supabase Storage
        const fileName = `${track.id}.${imageFormat}`;
        const { error: uploadError } = await supabase.storage
          .from("track-covers")
          .upload(fileName, imageBuffer, {
            contentType: `image/${imageFormat}`,
            upsert: true,
          });

        if (uploadError) {
          console.error(`Upload error for track ${track.id}:`, uploadError);
          results.push({ trackId: track.id, success: false, error: "Upload failed" });
          continue;
        }

        // Get public URL
        const { data: publicUrlData } = supabase.storage
          .from("track-covers")
          .getPublicUrl(fileName);

        const publicUrl = publicUrlData.publicUrl;

        // Update track with new image URL
        const { error: updateError } = await supabase
          .from("suno_tracks")
          .update({ image_url: publicUrl })
          .eq("id", track.id);

        if (updateError) {
          console.error(`Update error for track ${track.id}:`, updateError);
          results.push({ trackId: track.id, success: false, error: "Database update failed" });
          continue;
        }

        console.log(`Successfully generated cover for track ${track.id}`);
        results.push({ trackId: track.id, success: true });

        // Add a small delay between requests to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (trackError) {
        console.error(`Error processing track ${track.id}:`, trackError);
        results.push({ 
          trackId: track.id, 
          success: false, 
          error: trackError instanceof Error ? trackError.message : "Unknown error" 
        });
      }
    }

    const successCount = results.filter(r => r.success).length;
    const failCount = results.filter(r => !r.success).length;

    return new Response(
      JSON.stringify({
        message: `Processed ${results.length} tracks`,
        processed: successCount,
        failed: failCount,
        results,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in generate-track-covers:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
