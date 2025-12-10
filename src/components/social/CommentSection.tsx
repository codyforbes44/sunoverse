import { useState } from 'react';
import { useComments, Comment } from '@/hooks/useComments';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { MessageSquare, Send, Trash2, User } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface CommentSectionProps {
  trackId: string;
}

export const CommentSection = ({ trackId }: CommentSectionProps) => {
  const { user } = useAuth();
  const { comments, loading, addComment, deleteComment } = useComments(trackId);
  const [newComment, setNewComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    setSubmitting(true);
    const success = await addComment(newComment.trim());
    if (success) {
      setNewComment('');
    }
    setSubmitting(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-neon-cyan" />
        <h3 className="text-lg font-semibold">Comments ({comments.length})</h3>
      </div>

      {/* Add Comment Form */}
      {user ? (
        <form onSubmit={handleSubmit} className="flex gap-3">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your thoughts on this track..."
            className="flex-1 min-h-[80px] bg-card/50 border-border/50 focus:border-neon-cyan/50"
          />
          <Button
            type="submit"
            disabled={submitting || !newComment.trim()}
            className="bg-gradient-to-r from-neon-cyan to-neon-purple hover:opacity-90"
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      ) : (
        <p className="text-muted-foreground text-sm">
          Sign in to leave a comment
        </p>
      )}

      {/* Comments List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="animate-pulse flex gap-3">
              <div className="w-10 h-10 rounded-full bg-muted" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-muted rounded w-1/4" />
                <div className="h-3 bg-muted rounded w-3/4" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-muted-foreground text-center py-8">
          No comments yet. Be the first to share your thoughts!
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              isOwner={user?.id === comment.user_id}
              onDelete={() => deleteComment(comment.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

interface CommentCardProps {
  comment: Comment;
  isOwner: boolean;
  onDelete: () => void;
}

const CommentCard = ({ comment, isOwner, onDelete }: CommentCardProps) => {
  return (
    <div className="flex gap-3 p-4 rounded-lg bg-card/30 border border-border/30 group">
      <Avatar className="w-10 h-10">
        <AvatarImage src={comment.profile?.avatar_url || undefined} />
        <AvatarFallback className="bg-neon-purple/20">
          <User className="w-5 h-5 text-neon-purple" />
        </AvatarFallback>
      </Avatar>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-medium text-foreground">
            {comment.profile?.display_name || 'Anonymous'}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
          </span>
        </div>
        <p className="text-sm text-muted-foreground">{comment.content}</p>
      </div>

      {isOwner && (
        <Button
          variant="ghost"
          size="icon"
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      )}
    </div>
  );
};
