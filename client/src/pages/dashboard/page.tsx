import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { ResourceCard } from '@/components/ui/ResourceCard';
import { CourseCard } from '@/components/ui/CourseCard';
import { TemplateCard } from '@/components/ui/TemplateCard';
import { guides, tools, templates, courses } from '@/lib/data';
import { Home, Zap, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  return (
    <MainShell>
      <SectionHeader 
        title="Dashboard" 
        description="Welcome back to VibeKit. Here's what's new today."
        icon={Home}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <div className="p-6 rounded-xl bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border border-cyan-500/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-cyan-500/20 rounded-lg text-cyan-400">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg">Daily Streak</h3>
          </div>
          <p className="text-3xl font-bold text-foreground">12 Days</p>
          <p className="text-sm text-muted-foreground">Keep the vibe coding flow going!</p>
        </div>

        <div className="p-6 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/10 border border-purple-500/20">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-purple-500/20 rounded-lg text-purple-400">
              <TrendingUp className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg">Total Earnings</h3>
          </div>
          <p className="text-3xl font-bold text-foreground">$1,240</p>
          <p className="text-sm text-muted-foreground">Up 15% from last month</p>
        </div>

        <div className="p-6 rounded-xl bg-card border border-border flex flex-col justify-center items-center text-center">
          <h3 className="font-bold text-lg mb-2">Upgrade to Pro</h3>
          <p className="text-sm text-muted-foreground mb-4">Unlock all premium templates and courses.</p>
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-bold hover:bg-primary/90 transition-colors">
            View Plans
          </button>
        </div>
      </div>

      <SectionHeader title="Recommended for You" className="mb-6 text-xl" />
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        <CourseCard course={courses[0]} />
        <TemplateCard template={templates[0]} />
        <ResourceCard item={tools[0]} />
      </div>

      <SectionHeader title="Recent Guides" className="mb-6 text-xl" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {guides.map(guide => (
          <ResourceCard key={guide.id} item={{...guide, emoji: "📚"}} />
        ))}
      </div>
    </MainShell>
  );
}
