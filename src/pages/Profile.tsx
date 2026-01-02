import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import MainLayout from '@/components/layout/MainLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Camera, Loader2, Settings, Music, Heart, Users } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import SEOHead from '@/components/seo/SEOHead';
import GenerateCoversCard from '@/components/admin/GenerateCoversCard';
import { RequireRole } from '@/components/auth/RequireRole';

const Profile = () => {
  const { user, profile, loading, updateProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    display_name: '',
    username: '',
    bio: '',
  });
  
  const [stats, setStats] = useState({
    playlists: 0,
    favorites: 0,
    following: 0,
    followers: 0,
  });

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (profile) {
      setFormData({
        display_name: profile.display_name || '',
        username: profile.username || '',
        bio: profile.bio || '',
      });
    }
  }, [profile]);

  useEffect(() => {
    const fetchStats = async () => {
      if (!user) return;
      
      const [playlistsResult, favoritesResult, followingResult, followersResult] = await Promise.all([
        supabase.from('playlists').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('favorites').select('id', { count: 'exact', head: true }).eq('user_id', user.id),
        supabase.from('followers').select('id', { count: 'exact', head: true }).eq('follower_id', user.id),
        supabase.from('followers').select('id', { count: 'exact', head: true }).eq('following_id', user.id),
      ]);
      
      setStats({
        playlists: playlistsResult.count || 0,
        favorites: favoritesResult.count || 0,
        following: followingResult.count || 0,
        followers: followersResult.count || 0,
      });
    };
    
    fetchStats();
  }, [user]);

  const handleSave = async () => {
    setIsSaving(true);
    const { error } = await updateProfile(formData);
    
    if (error) {
      toast({
        title: 'Error',
        description: 'Failed to update profile. Please try again.',
        variant: 'destructive',
      });
    } else {
      toast({
        title: 'Profile updated',
        description: 'Your profile has been updated successfully.',
      });
      setIsEditing(false);
    }
    
    setIsSaving(false);
  };

  if (loading) {
    return (
      <MainLayout>
        <SEOHead
          title="Profile"
          description="Manage your SunoVerse profile and settings."
          url="/profile"
          noindex={true}
        />
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

  const initials = profile?.display_name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase() || user?.email?.[0].toUpperCase() || 'U';

  const displayName = profile?.display_name || 'Anonymous User';
  const pageTitle = `${displayName}'s Profile`;

  return (
    <MainLayout>
      <SEOHead
        title={pageTitle}
        description={`View ${displayName}'s profile on SunoVerse. See their playlists, favorites, and music activity.`}
        url="/profile"
        noindex={true}
      />
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Profile Header */}
        <header className="relative">
          {/* Banner */}
          <div className="h-48 bg-gradient-to-r from-primary/30 via-accent/20 to-primary/30 rounded-2xl" />
          
          {/* Avatar and Info */}
          <div className="absolute -bottom-16 left-8 flex items-end gap-6">
            <div className="relative">
              <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
                <AvatarImage src={profile?.avatar_url || undefined} alt={displayName} />
                <AvatarFallback className="text-2xl bg-primary/20 text-primary">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <button 
                className="absolute bottom-2 right-2 p-2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
                aria-label="Change profile picture"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          {/* Edit Button */}
          <div className="absolute bottom-4 right-4">
            <Button
              variant="outline"
              onClick={() => setIsEditing(!isEditing)}
              className="border-border/50"
            >
              <Settings className="w-4 h-4 mr-2" aria-hidden="true" />
              {isEditing ? 'Cancel' : 'Edit Profile'}
            </Button>
          </div>
        </header>

        {/* Profile Content */}
        <main className="pt-20 space-y-8">
          {/* Stats */}
          <section aria-labelledby="stats-heading">
            <h2 id="stats-heading" className="sr-only">Profile Statistics</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <article className="glass-card p-4 rounded-xl text-center">
                <Music className="w-5 h-5 mx-auto mb-2 text-primary" aria-hidden="true" />
                <p className="text-2xl font-bold">{stats.playlists}</p>
                <p className="text-sm text-muted-foreground">Playlists</p>
              </article>
              <article className="glass-card p-4 rounded-xl text-center">
                <Heart className="w-5 h-5 mx-auto mb-2 text-pink-500" aria-hidden="true" />
                <p className="text-2xl font-bold">{stats.favorites}</p>
                <p className="text-sm text-muted-foreground">Favorites</p>
              </article>
              <article className="glass-card p-4 rounded-xl text-center">
                <Users className="w-5 h-5 mx-auto mb-2 text-accent" aria-hidden="true" />
                <p className="text-2xl font-bold">{stats.following}</p>
                <p className="text-sm text-muted-foreground">Following</p>
              </article>
              <article className="glass-card p-4 rounded-xl text-center">
                <Users className="w-5 h-5 mx-auto mb-2 text-accent" aria-hidden="true" />
                <p className="text-2xl font-bold">{stats.followers}</p>
                <p className="text-sm text-muted-foreground">Followers</p>
              </article>
            </div>
          </section>

          {/* Edit Form / Display */}
          {isEditing ? (
            <section className="glass-card p-6 rounded-xl space-y-6" aria-labelledby="edit-heading">
              <h2 id="edit-heading" className="text-xl font-semibold">Edit Profile</h2>
              
              <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); handleSave(); }}>
                <div className="space-y-2">
                  <Label htmlFor="display_name">Display Name</Label>
                  <Input
                    id="display_name"
                    value={formData.display_name}
                    onChange={(e) => setFormData({ ...formData, display_name: e.target.value })}
                    className="bg-background/50"
                    placeholder="Your display name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="bg-background/50"
                    placeholder="@username"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={formData.bio}
                    onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                    className="bg-background/50 resize-none"
                    placeholder="Tell us about yourself..."
                    rows={4}
                  />
                </div>
                
                <div className="flex gap-3">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                    Save Changes
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </section>
          ) : (
            <section className="glass-card p-6 rounded-xl space-y-4" aria-labelledby="profile-info-heading">
              <div>
                <h1 id="profile-info-heading" className="text-2xl font-bold">{displayName}</h1>
                {profile?.username && (
                  <p className="text-muted-foreground">@{profile.username}</p>
                )}
              </div>
              
              {profile?.bio && (
                <p className="text-muted-foreground">{profile.bio}</p>
              )}
              
              <p className="text-sm text-muted-foreground">
                Member since {new Date(profile?.created_at || Date.now()).toLocaleDateString('en-US', { 
                  month: 'long', 
                  year: 'numeric' 
                })}
              </p>
            </section>
          )}

          {/* Admin Tools - Protected by Role */}
          <RequireRole role="admin">
            <section className="space-y-4" aria-labelledby="admin-tools-heading">
              <h2 id="admin-tools-heading" className="text-xl font-semibold">Admin Tools</h2>
              <GenerateCoversCard />
            </section>
          </RequireRole>
        </main>
      </div>
    </MainLayout>
  );
};

export default Profile;
