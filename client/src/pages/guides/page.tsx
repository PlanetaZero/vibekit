import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ResourceCard } from '@/components/ui/ResourceCard';
import { guides } from '@/lib/data';
import { Book } from 'lucide-react';

export default function Guides() {
  return (
    <MainShell>
      <SectionHeader 
        title="Guides" 
        description="Master Vibe Coding with our step-by-step tutorials."
        icon={Book}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {guides.map(guide => (
          <ResourceCard key={guide.id} item={{...guide, emoji: "📚"}} />
        ))}
        {/* Placeholder for more content */}
        <ResourceCard item={{id: 'g-4', title: 'Advanced Patterns', description: 'Coming soon...', emoji: '🔒'}} />
      </div>
    </MainShell>
  );
}
