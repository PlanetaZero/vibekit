import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TemplateCard } from '@/components/ui/TemplateCard';
import { templates } from '@/lib/data';
import { ShoppingCart } from 'lucide-react';

export default function Marketplace() {
  return (
    <MainShell>
      <SectionHeader 
        title="Marketplace" 
        description="Premium templates, UI kits, and resources."
        icon={ShoppingCart}
      />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {templates.map(tpl => (
          <TemplateCard key={tpl.id} template={tpl} />
        ))}
      </div>
    </MainShell>
  );
}
