import React from 'react';
import { cn } from '@/lib/utils';

interface SectionHeaderProps {
  title: string;
  description?: string;
  icon?: React.ElementType;
  className?: string;
  action?: React.ReactNode;
}

export function SectionHeader({ title, description, icon: Icon, className, action }: SectionHeaderProps) {
  return (
    <div className={cn("flex items-end justify-between mb-8 pb-4 border-b border-border/50", className)}>
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-3">
          {Icon && <Icon className="w-6 h-6 text-primary" />}
          {title}
        </h2>
        {description && (
          <p className="text-muted-foreground text-sm md:text-base max-w-2xl">
            {description}
          </p>
        )}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}
