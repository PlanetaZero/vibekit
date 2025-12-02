import React from 'react';
import { cn } from '@/lib/utils';
import { FavoriteButton } from './FavoriteButton';
import { Tag } from './Tag';
import { Button } from './button';
import { ShoppingCart } from 'lucide-react';

interface TemplateCardProps {
  template: {
    id: string;
    title: string;
    description: string;
    price: number;
    tags: string[];
    image: string;
  };
}

export function TemplateCard({ template }: TemplateCardProps) {
  return (
    <div className="group relative glass-card rounded-xl overflow-hidden flex flex-col">
      <div className="absolute top-4 right-4 z-10">
        <FavoriteButton item={template} className="bg-black/20 backdrop-blur-md text-white" />
      </div>

      {/* Preview Image Placeholder */}
      <div className="h-48 w-full bg-muted relative overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/20 font-bold text-4xl uppercase tracking-widest select-none">
          Preview
        </div>
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
           <Button variant="secondary" className="translate-y-4 group-hover:translate-y-0 transition-transform">
             View Demo
           </Button>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg truncate pr-2">{template.title}</h3>
          <span className="font-mono font-bold text-primary">${template.price}</span>
        </div>
        
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{template.description}</p>
        
        <div className="flex flex-wrap gap-2 mt-auto">
          {template.tags.slice(0, 3).map(tag => (
            <Tag key={tag} variant="secondary" className="text-[10px]">{tag}</Tag>
          ))}
        </div>
        
        <Button className="w-full mt-4 gap-2">
          <ShoppingCart className="w-4 h-4" /> Buy Now
        </Button>
      </div>
    </div>
  );
}
