import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Shield, Users, Link, TrendingUp, DollarSign } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

export default function Admin() {
  const { isAuthenticated, isLoading } = useAuth();

  React.useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      // Redirect to login if not authenticated
      window.location.href = "/auth/login";
    }
  }, [isAuthenticated, isLoading]);

  if (isLoading) {
    return (
      <MainShell>
        <div className="flex items-center justify-center py-20">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </MainShell>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect
  }

  return (
    <MainShell>
      <SectionHeader 
        title="Admin Panel" 
        description="Manage your VibeKit platform"
        icon={Shield}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="glass-card p-6 rounded-xl border border-border">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-primary/20 rounded-lg">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <h3 className="font-bold">Users</h3>
          </div>
          <p className="text-3xl font-bold">-</p>
          <p className="text-sm text-muted-foreground">Total users</p>
        </div>

        <div className="glass-card p-6 rounded-xl border border-border">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-green-500/20 rounded-lg">
              <Link className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="font-bold">Affiliate Clicks</h3>
          </div>
          <p className="text-3xl font-bold">-</p>
          <p className="text-sm text-muted-foreground">Total clicks</p>
        </div>

        <div className="glass-card p-6 rounded-xl border border-border">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <TrendingUp className="w-5 h-5 text-blue-500" />
            </div>
            <h3 className="font-bold">Conversions</h3>
          </div>
          <p className="text-3xl font-bold">-</p>
          <p className="text-sm text-muted-foreground">Total conversions</p>
        </div>

        <div className="glass-card p-6 rounded-xl border border-border">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-yellow-500/20 rounded-lg">
              <DollarSign className="w-5 h-5 text-yellow-500" />
            </div>
            <h3 className="font-bold">Revenue</h3>
          </div>
          <p className="text-3xl font-bold">-</p>
          <p className="text-sm text-muted-foreground">Total revenue</p>
        </div>
      </div>

      <div className="glass-card p-6 rounded-xl border border-border">
        <h3 className="text-xl font-bold mb-4">Admin Functions</h3>
        <div className="space-y-4">
          <p className="text-muted-foreground">
            Admin panel functionality coming soon. This area is protected and requires authentication.
          </p>
        </div>
      </div>
    </MainShell>
  );
}

