import React from 'react';
import { Button } from '@/components/ui/button';
import vibeKitLogo from '@assets/generated_images/vibekit_logo_abstract_futuristic.png';
import { Zap, Code2, ShoppingCart, GraduationCap, Star } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-indigo-500/10" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.1)_0%,transparent_100%)]" />
        
        <div className="relative max-w-6xl mx-auto px-6 py-20 text-center">
          <div className="w-20 h-20 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30 mb-8 mx-auto overflow-hidden">
            <img src={vibeKitLogo} alt="VibeKit" className="w-full h-full object-cover" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-6">
            <span className="gradient-text">VibeKit</span> Business Edition
          </h1>
          
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            The ultimate toolkit for Vibe Coding. Build faster, learn smarter, and grow your digital business.
          </p>
          
          <div className="flex gap-4 justify-center">
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={() => window.location.href = "/api/login"}
            >
              Get Started Free
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              className="border-primary/30 hover:bg-primary/10"
            >
              Learn More
            </Button>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="glass-card p-6 rounded-xl text-center">
            <div className="w-12 h-12 rounded-lg bg-cyan-500/20 flex items-center justify-center mx-auto mb-4 border border-cyan-500/30">
              <Code2 className="w-6 h-6 text-cyan-400" />
            </div>
            <h3 className="font-bold mb-2">Guides & Tools</h3>
            <p className="text-sm text-muted-foreground">Master Vibe Coding with step-by-step tutorials and utilities.</p>
          </div>

          <div className="glass-card p-6 rounded-xl text-center">
            <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center mx-auto mb-4 border border-purple-500/30">
              <ShoppingCart className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="font-bold mb-2">Marketplace</h3>
            <p className="text-sm text-muted-foreground">Premium templates and boilerplates ready to ship.</p>
          </div>

          <div className="glass-card p-6 rounded-xl text-center">
            <div className="w-12 h-12 rounded-lg bg-indigo-500/20 flex items-center justify-center mx-auto mb-4 border border-indigo-500/30">
              <GraduationCap className="w-6 h-6 text-indigo-400" />
            </div>
            <h3 className="font-bold mb-2">Courses</h3>
            <p className="text-sm text-muted-foreground">Learn from experts and level up your skills.</p>
          </div>

          <div className="glass-card p-6 rounded-xl text-center">
            <div className="w-12 h-12 rounded-lg bg-amber-500/20 flex items-center justify-center mx-auto mb-4 border border-amber-500/30">
              <Star className="w-6 h-6 text-amber-400" />
            </div>
            <h3 className="font-bold mb-2">Sync Favorites</h3>
            <p className="text-sm text-muted-foreground">Save and access your favorites across all devices.</p>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-4xl mx-auto px-6 py-20 text-center">
        <div className="glass-card p-12 rounded-2xl border border-primary/20">
          <h2 className="text-3xl font-bold mb-4">Ready to start building?</h2>
          <p className="text-muted-foreground mb-8">Join the Vibe Coding community today.</p>
          <Button 
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={() => window.location.href = "/api/login"}
          >
            Sign in to Continue
          </Button>
        </div>
      </div>
    </div>
  );
}
