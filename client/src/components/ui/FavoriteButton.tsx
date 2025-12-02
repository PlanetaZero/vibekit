import React from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useApp } from '@/context/AppContext';

interface FavoriteButtonProps {
  item: any;
  className?: string;
}

export function FavoriteButton({ item, className }: FavoriteButtonProps) {
  const { isFavorite, toggleFavorite } = useApp();
  const active = isFavorite(item.id);

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleFavorite(item);
      }}
      className={cn(
        "p-2 rounded-full transition-all duration-200 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-primary/50",
        active ? "text-yellow-400" : "text-muted-foreground hover:text-foreground",
        className
      )}
      aria-label={active ? "Remove from favorites" : "Add to favorites"}
    >
      <Star className={cn("w-5 h-5", active && "fill-yellow-400")} />
    </button>
  );
}
