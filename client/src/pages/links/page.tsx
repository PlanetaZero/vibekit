import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ResourceCard } from '@/components/ui/ResourceCard';
import { useAffiliates } from '@/hooks/useAffiliates';
import { Link, Loader2 } from 'lucide-react';

export default function Links() {
  const { data: links = [], isLoading, error } = useAffiliates();

  if (isLoading) {
    return (
      <MainShell>
        <SectionHeader 
          title="Affiliate Links" 
          description="Our curated list of partners. Use these links to support us."
          icon={Link}
        />
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
        </div>
      </MainShell>
    );
  }

  if (error) {
    return (
      <MainShell>
        <SectionHeader 
          title="Affiliate Links" 
          description="Our curated list of partners. Use these links to support us."
          icon={Link}
        />
        <div className="text-center py-20 text-muted-foreground">
          <p>Failed to load affiliate links. Please try again later.</p>
        </div>
      </MainShell>
    );
  }

  return (
    <MainShell>
      <SectionHeader 
        title="Affiliate Links" 
        description="Our curated list of partners. Use these links to support us."
        icon={Link}
      />
      {links.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <Link className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <h3 className="text-xl font-medium mb-2">No affiliate links available</h3>
          <p>Check back soon for our partner links.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {links.map((link: any) => (
            <ResourceCard 
              key={link.id} 
              item={{
                ...link, 
                id: link.id, 
                title: link.name,
                // Usar URL de tracking en lugar de URL directa
                url: `/api/affiliates/${link.id}/click?redirect=true`
              }} 
            />
          ))}
        </div>
      )}
    </MainShell>
  );
}
