import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface GenerateParams {
  prompt: string;
  style?: string;
  title?: string;
  instrumental?: boolean;
}

interface GenerateResult {
  taskId: string;
  status: string;
}

export function useSunoGenerate() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [taskId, setTaskId] = useState<string | null>(null);

  const generate = useCallback(async (params: GenerateParams): Promise<GenerateResult | null> => {
    setIsGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('suno-generate', {
        body: params,
      });

      if (error) {
        throw error;
      }

      if (data.error) {
        throw new Error(data.error);
      }

      setTaskId(data.taskId);
      toast.success('Track generation started!');
      return data;
    } catch (error) {
      console.error('Generate error:', error);
      toast.error('Failed to start track generation');
      return null;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  const checkStatus = useCallback(async (checkTaskId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('suno-tracks', {
        body: {},
      });

      // Use query params approach via fetch for GET request
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/suno-tracks?taskId=${checkTaskId}`,
        {
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to check status');
      }

      const statusData = await response.json();
      return statusData;
    } catch (error) {
      console.error('Status check error:', error);
      return null;
    }
  }, []);

  return {
    generate,
    checkStatus,
    isGenerating,
    taskId,
  };
}
