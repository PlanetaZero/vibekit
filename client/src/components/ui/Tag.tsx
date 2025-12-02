import React from 'react';
import { cn } from '@/lib/utils';

interface TagProps {
  children: React.ReactNode;
  className?: string;
  variant?: 'default' | 'outline' | 'secondary' | 'accent';
}

export function Tag({ children, className, variant = 'default' }: TagProps) {
  const variants = {
    default: "bg-primary/10 text-primary border-primary/20",
    outline: "border-border text-muted-foreground",
    secondary: "bg-secondary/10 text-secondary-foreground border-secondary/20",
    accent: "bg-accent/50 text-accent-foreground border-accent",
  };

  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border",
      variants[variant],
      className
    )}>
      {children}
    </span>
  );
}
