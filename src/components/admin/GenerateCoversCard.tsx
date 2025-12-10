import React, { useState } from 'react';
import { Sparkles, Loader2, Image } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useGenerateCovers } from '@/hooks/useGenerateCovers';

const GenerateCoversCard: React.FC = () => {
  const { generateCovers, isGenerating, progress } = useGenerateCovers();
  const [batchSize, setBatchSize] = useState('5');

  const handleGenerate = async () => {
    await generateCovers(parseInt(batchSize, 10));
  };

  return (
    <Card className="bg-gradient-card border-border/30">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Image className="w-5 h-5 text-primary" />
          Generate AI Cover Art
        </CardTitle>
        <CardDescription>
          Generate unique AI-powered cover images for tracks that don't have valid artwork
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="text-sm text-muted-foreground mb-2 block">Batch Size</label>
            <Select value={batchSize} onValueChange={setBatchSize}>
              <SelectTrigger>
                <SelectValue placeholder="Select batch size" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 track</SelectItem>
                <SelectItem value="3">3 tracks</SelectItem>
                <SelectItem value="5">5 tracks</SelectItem>
                <SelectItem value="10">10 tracks</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex-1">
            <label className="text-sm text-muted-foreground mb-2 block">&nbsp;</label>
            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-gradient-primary"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Generate Covers
                </>
              )}
            </Button>
          </div>
        </div>

        {progress && (
          <div className="text-sm p-3 rounded-lg bg-muted/50">
            <span className="text-green-500 font-medium">{progress.processed} generated</span>
            {progress.failed > 0 && (
              <span className="text-destructive font-medium ml-2">{progress.failed} failed</span>
            )}
          </div>
        )}

        <p className="text-xs text-muted-foreground">
          Note: Cover generation uses AI and may take a few seconds per track. Rate limits may apply.
        </p>
      </CardContent>
    </Card>
  );
};

export default GenerateCoversCard;
