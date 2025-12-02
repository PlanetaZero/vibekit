import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Library } from 'lucide-react';

export default function LibraryPage() {
  return (
    <MainShell>
      <SectionHeader 
        title="Library" 
        description="Your personal collection of resources."
        icon={Library}
      />
      <div className="text-center py-20 text-muted-foreground">
        <Library className="w-16 h-16 mx-auto mb-4 opacity-20" />
        <h3 className="text-xl font-medium mb-2">Library is empty</h3>
        <p>Start adding resources to build your library.</p>
      </div>
    </MainShell>
  );
}
