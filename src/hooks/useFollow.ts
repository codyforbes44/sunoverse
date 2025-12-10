import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';

export const useFollow = (creatorUserId: string | undefined) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isFollowing, setIsFollowing] = useState(false);
  const [followerCount, setFollowerCount] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!creatorUserId) return;
    
    const fetchFollowStatus = async () => {
      // Get follower count
      const { count } = await supabase
        .from('followers')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', creatorUserId);
      
      setFollowerCount(count || 0);

      // Check if current user follows this creator
      if (user) {
        const { data } = await supabase
          .from('followers')
          .select('id')
          .eq('follower_id', user.id)
          .eq('following_id', creatorUserId)
          .maybeSingle();
        
        setIsFollowing(!!data);
      }
    };

    fetchFollowStatus();
  }, [creatorUserId, user]);

  const toggleFollow = async () => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to follow creators",
        variant: "destructive",
      });
      return;
    }

    if (!creatorUserId) return;

    setLoading(true);
    try {
      if (isFollowing) {
        await supabase
          .from('followers')
          .delete()
          .eq('follower_id', user.id)
          .eq('following_id', creatorUserId);
        
        setIsFollowing(false);
        setFollowerCount(prev => prev - 1);
        toast({ title: "Unfollowed", description: "You unfollowed this creator" });
      } else {
        await supabase
          .from('followers')
          .insert({ follower_id: user.id, following_id: creatorUserId });
        
        setIsFollowing(true);
        setFollowerCount(prev => prev + 1);
        toast({ title: "Following!", description: "You're now following this creator" });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Something went wrong",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return { isFollowing, followerCount, toggleFollow, loading };
};
