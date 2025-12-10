import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Sparkles, Loader2, Music } from 'lucide-react';
import { useSunoGenerate } from '@/hooks/useSunoGenerate';
import { toast } from 'sonner';

const STYLE_PRESETS = [
  'Pop', 'Rock', 'Hip Hop', 'Electronic', 'Jazz', 'Classical', 
  'R&B', 'Country', 'Indie', 'Metal', 'Lo-fi', 'Ambient'
];

interface GenerateTrackDialogProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function GenerateTrackDialog({ open: controlledOpen, onOpenChange }: GenerateTrackDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [prompt, setPrompt] = useState('');
  const [title, setTitle] = useState('');
  const [style, setStyle] = useState('');
  const [instrumental, setInstrumental] = useState(false);
  const { generate, isGenerating, checkStatus } = useSunoGenerate();

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const setOpen = isControlled ? (onOpenChange || (() => {})) : setInternalOpen;

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    const result = await generate({
      prompt: prompt.trim(),
      title: title.trim() || undefined,
      style: style.trim() || undefined,
      instrumental,
    });

    if (result) {
      toast.success('Track generation started! It may take 1-2 minutes.');
      
      // Poll for completion
      const pollInterval = setInterval(async () => {
        const status = await checkStatus(result.taskId);
        if (status?.status === 'complete') {
          clearInterval(pollInterval);
          toast.success('Your track is ready!');
        }
      }, 10000); // Check every 10 seconds

      // Clear after 5 minutes max
      setTimeout(() => clearInterval(pollInterval), 300000);
      
      setOpen(false);
      setPrompt('');
      setTitle('');
      setStyle('');
      setInstrumental(false);
    }
  };

  const dialogContent = (
    <DialogContent className="sm:max-w-[500px] bg-card border-border max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2 text-xl">
          <Music className="h-5 w-5 text-primary" />
          Generate AI Track
        </DialogTitle>
      </DialogHeader>
      
      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <Label htmlFor="prompt">Prompt *</Label>
          <Textarea
            id="prompt"
            placeholder="Describe your song... e.g., 'An upbeat summer anthem about chasing dreams with catchy hooks and energetic vocals'"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="min-h-[100px] bg-background/50"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="title">Title (optional)</Label>
          <Input
            id="title"
            placeholder="Give your track a name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="bg-background/50"
          />
        </div>

        <div className="space-y-2">
          <Label>Style (optional)</Label>
          <div className="flex flex-wrap gap-2">
            {STYLE_PRESETS.map((preset) => (
              <Button
                key={preset}
                variant={style === preset ? 'default' : 'outline'}
                size="sm"
                onClick={() => setStyle(style === preset ? '' : preset)}
                className="text-xs"
              >
                {preset}
              </Button>
            ))}
          </div>
          <Input
            placeholder="Or type custom style..."
            value={style}
            onChange={(e) => setStyle(e.target.value)}
            className="bg-background/50 mt-2"
          />
        </div>

        <div className="flex items-center justify-between">
          <Label htmlFor="instrumental">Instrumental only</Label>
          <Switch
            id="instrumental"
            checked={instrumental}
            onCheckedChange={setInstrumental}
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={() => setOpen(false)}>
          Cancel
        </Button>
        <Button 
          onClick={handleGenerate} 
          disabled={isGenerating || !prompt.trim()}
          className="gap-2"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Generate
            </>
          )}
        </Button>
      </div>
    </DialogContent>
  );

  // If controlled, don't render the trigger
  if (isControlled) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        {dialogContent}
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 bg-gradient-to-r from-primary to-accent hover:opacity-90">
          <Sparkles className="h-4 w-4" />
          Generate Track
        </Button>
      </DialogTrigger>
      {dialogContent}
    </Dialog>
  );
}
