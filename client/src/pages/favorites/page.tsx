import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ResourceCard } from '@/components/ui/ResourceCard';
import { useApp } from '@/context/AppContext';
import { Star } from 'lucide-react';

export default function Favorites() {
  const { favorites } = useApp();

  return (
    <MainShell>
      <SectionHeader 
        title="Favorites" 
        description="Your saved items for quick access."
        icon={Star}
      />
      
      {favorites.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Star className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <h3 className="text-xl font-medium mb-2">No favorites yet</h3>
          <p>Star items across the app to see them here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((item: any) => (
            <ResourceCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </MainShell>
  );
}
