import React from 'react';
import { cn } from '@/lib/utils';
import { FavoriteButton } from './FavoriteButton';
import { Tag } from './Tag';
import { ArrowUpRight } from 'lucide-react';

interface ResourceCardProps {
  item: {
    id: string;
    title?: string;
    name?: string;
    description: string;
    tags?: string[];
    url?: string;
    category?: string;
    emoji?: string;
    icon?: any;
  };
  className?: string;
}

export function ResourceCard({ item, className }: ResourceCardProps) {
  return (
    <div className={cn(
      "group relative glass-card rounded-xl p-6 flex flex-col h-full",
      className
    )}>
      <div className="absolute top-4 right-4 z-10 opacity-0 group-hover:opacity-100 transition-opacity">
        <FavoriteButton item={item} />
      </div>

      <div className="flex items-start gap-4 mb-4">
        <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center text-2xl border border-white/10 group-hover:border-primary/50 transition-colors">
          {item.emoji || (item.icon ? <item.icon className="w-6 h-6 text-primary" /> : "📄")}
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
            {item.title || item.name}
          </h3>
          {item.category && (
            <span className="text-xs text-muted-foreground">{item.category}</span>
          )}
        </div>
      </div>

      <p className="text-muted-foreground text-sm mb-6 flex-grow line-clamp-2">
        {item.description}
      </p>

      <div className="flex items-center justify-between mt-auto">
        <div className="flex flex-wrap gap-2">
          {item.tags?.slice(0, 2).map(tag => (
            <Tag key={tag}>{tag}</Tag>
          ))}
        </div>
        
        {item.url && (
          <a 
            href={item.url} 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-sm font-medium text-primary flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            Visit <ArrowUpRight className="w-3 h-3" />
          </a>
        )}
      </div>
    </div>
  );
}
