import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ResourceCard } from '@/components/ui/ResourceCard';
import { tools } from '@/lib/data';
import { Wrench } from 'lucide-react';

export default function Tools() {
  return (
    <MainShell>
      <SectionHeader 
        title="Tools" 
        description="Essential utilities to speed up your workflow."
        icon={Wrench}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tools.map(tool => (
          <ResourceCard key={tool.id} item={tool} />
        ))}
      </div>
    </MainShell>
  );
}
