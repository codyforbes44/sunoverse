import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const SUNO_API_KEY = Deno.env.get('SUNO_API_KEY');
    if (!SUNO_API_KEY) {
      throw new Error('SUNO_API_KEY is not configured');
    }

    const url = new URL(req.url);
    const taskId = url.searchParams.get('taskId');

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // If taskId provided, fetch specific track status
    if (taskId) {
      console.log('Fetching track status for taskId:', taskId);

      const response = await fetch(`https://sunoapi.org/api/v1/generate/record-info?taskId=${taskId}`, {
        headers: {
          'Authorization': `Bearer ${SUNO_API_KEY}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Suno API error:', response.status, errorText);
        throw new Error(`Suno API error: ${response.status}`);
      }

      const data = await response.json();
      console.log('Suno track info:', data);

      // Update database with track info if complete
      if (data.status === 'complete' && data.response?.sunoData) {
        const tracks = data.response.sunoData;
        
        for (const track of tracks) {
          const { error: updateError } = await supabase
            .from('suno_tracks')
            .update({
              suno_id: track.id,
              title: track.title || track.prompt?.slice(0, 50),
              audio_url: track.audioUrl || track.audio_url,
              stream_url: track.streamUrl || track.stream_url,
              image_url: track.imageUrl || track.image_url,
              duration: track.duration || 0,
              tags: track.tags || [],
              lyrics: track.lyrics,
              status: 'complete',
              updated_at: new Date().toISOString(),
            })
            .eq('task_id', taskId);

          if (updateError) {
            console.error('Database update error:', updateError);
          }
        }
      }

      return new Response(JSON.stringify(data), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Otherwise, fetch all completed tracks from database
    const { data: tracks, error } = await supabase
      .from('suno_tracks')
      .select('*')
      .eq('status', 'complete')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error) {
      throw error;
    }

    return new Response(JSON.stringify({ tracks }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in suno-tracks:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
