import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { snippets } from '@/lib/data';
import { Code2, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

export default function Snippets() {
  const { toast } = useToast();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      description: "Snippet copied to clipboard",
    });
  };

  return (
    <MainShell>
      <SectionHeader 
        title="Snippets" 
        description="Copy-paste ready code blocks for your projects."
        icon={Code2}
      />
      <div className="grid grid-cols-1 gap-6">
        {snippets.map(snip => (
          <div key={snip.id} className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 bg-muted/30 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="text-xs font-mono text-primary bg-primary/10 px-2 py-1 rounded">
                  {snip.language}
                </div>
                <h3 className="font-medium text-sm">{snip.title}</h3>
              </div>
              <Button 
                variant="ghost" 
                size="icon" 
                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                onClick={() => copyToClipboard(snip.code)}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <div className="p-4 bg-black/30 font-mono text-sm text-muted-foreground overflow-x-auto">
              <pre>{snip.code}</pre>
            </div>
          </div>
        ))}
      </div>
    </MainShell>
  );
}
