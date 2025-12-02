import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ResourceCard } from '@/components/ui/ResourceCard';
import { affiliateLinks } from '@/lib/data';
import { Link } from 'lucide-react';

export default function Links() {
  return (
    <MainShell>
      <SectionHeader 
        title="Affiliate Links" 
        description="Our curated list of partners. Use these links to support us."
        icon={Link}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {affiliateLinks.map((link, i) => (
          <ResourceCard key={i} item={{...link, id: `aff-${i}`, title: link.name}} />
        ))}
      </div>
    </MainShell>
  );
}
