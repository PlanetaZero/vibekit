import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Search, Bell, Menu } from 'lucide-react';
import { CommandPalette } from '@/components/search/CommandPalette';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface TopbarProps {
  onMenuClick?: () => void;
  className?: string;
}

export function Topbar({ onMenuClick, className }: TopbarProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className={cn("h-16 px-6 border-b border-border bg-background/80 backdrop-blur-md flex items-center justify-between sticky top-0 z-40", className)}>
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={onMenuClick}>
            <Menu className="w-5 h-5" />
          </Button>
          
          <div 
            className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-card border border-border rounded-md text-sm text-muted-foreground cursor-pointer hover:border-primary/30 hover:text-foreground transition-colors w-64 shadow-sm"
            onClick={() => setOpen(true)}
          >
            <Search className="w-4 h-4" />
            <span>Search...</span>
            <kbd className="ml-auto pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">
              <span className="text-xs">⌘</span>K
            </kbd>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                 <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground relative">
                  <Bell className="w-5 h-5" />
                  <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full border-2 border-background" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Notifications</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
          
          <div className="hidden md:block ml-2">
             <Button 
               variant="outline" 
               size="sm" 
               className="border-primary/20 text-primary hover:bg-primary/10 hover:text-primary"
             >
               Upgrade to Pro
             </Button>
          </div>
        </div>
      </div>
      
      <CommandPalette open={open} onOpenChange={setOpen} />
    </>
  );
}
