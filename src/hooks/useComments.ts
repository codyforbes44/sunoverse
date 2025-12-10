import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export interface Comment {
  id: string;
  user_id: string;
  track_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  profile?: {
    display_name: string | null;
    avatar_url: string | null;
  };
}

export const useComments = (trackId: string) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchComments = async () => {
    // Fetch comments
    const { data: commentsData, error } = await supabase
      .from('comments')
      .select('*')
      .eq('track_id', trackId)
      .order('created_at', { ascending: false });

    if (error || !commentsData) {
      setLoading(false);
      return;
    }

    // Fetch profiles for comment authors
    const userIds = [...new Set(commentsData.map(c => c.user_id))];
    
    if (userIds.length > 0) {
      const { data: profiles } = await supabase
        .from('profiles')
        .select('user_id, display_name, avatar_url')
        .in('user_id', userIds);

      const profileMap = new Map(profiles?.map(p => [p.user_id, p]) || []);

      setComments(commentsData.map(c => ({
        ...c,
        profile: profileMap.get(c.user_id) || { display_name: null, avatar_url: null }
      })));
    } else {
      setComments(commentsData.map(c => ({
        ...c,
        profile: { display_name: null, avatar_url: null }
      })));
    }
    
    setLoading(false);
  };

  useEffect(() => {
    fetchComments();

    // Subscribe to realtime updates
    const channel = supabase
      .channel(`comments-${trackId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'comments',
          filter: `track_id=eq.${trackId}`
        },
        () => {
          fetchComments();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [trackId]);

  const addComment = async (content: string) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to comment",
        variant: "destructive",
      });
      return false;
    }

    const { error } = await supabase
      .from('comments')
      .insert({ user_id: user.id, track_id: trackId, content });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to add comment",
        variant: "destructive",
      });
      return false;
    }

    toast({ title: "Comment added!" });
    return true;
  };

  const deleteComment = async (commentId: string) => {
    const { error } = await supabase
      .from('comments')
      .delete()
      .eq('id', commentId);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete comment",
        variant: "destructive",
      });
      return false;
    }

    toast({ title: "Comment deleted" });
    return true;
  };

  return { comments, loading, addComment, deleteComment };
};
