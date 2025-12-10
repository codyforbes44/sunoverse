import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface GenerationResult {
  trackId: string;
  success: boolean;
  error?: string;
}

interface GenerateCoversResponse {
  message: string;
  processed: number;
  failed: number;
  results: GenerationResult[];
}

export const useGenerateCovers = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<{ processed: number; failed: number } | null>(null);

  const generateCovers = async (batchSize: number = 5, trackId?: string) => {
    setIsGenerating(true);
    setProgress(null);

    try {
      const { data, error } = await supabase.functions.invoke<GenerateCoversResponse>('generate-track-covers', {
        body: { batchSize, trackId },
      });

      if (error) {
        console.error('Error generating covers:', error);
        toast.error('Failed to generate covers: ' + error.message);
        return null;
      }

      if (data) {
        setProgress({ processed: data.processed, failed: data.failed });
        
        if (data.processed > 0) {
          toast.success(`Generated ${data.processed} cover${data.processed > 1 ? 's' : ''} successfully!`);
        } else if (data.failed > 0) {
          toast.error(`Failed to generate ${data.failed} cover${data.failed > 1 ? 's' : ''}`);
        } else {
          toast.info('No tracks need cover generation');
        }
        
        return data;
      }

      return null;
    } catch (err) {
      console.error('Error calling generate-track-covers:', err);
      toast.error('Failed to connect to cover generation service');
      return null;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    generateCovers,
    isGenerating,
    progress,
  };
};
