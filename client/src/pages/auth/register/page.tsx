import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import vibeKitLogo from '@assets/generated_images/vibekit_logo_abstract_futuristic.png';

export default function Register() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
         <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30 mb-6 overflow-hidden">
             <img src={vibeKitLogo} alt="VibeKit" className="w-full h-full object-cover" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight">Create an account</h2>
          <p className="text-muted-foreground mt-2">Join the Vibe Coding community</p>
        </div>

        <div className="glass-card p-8 rounded-xl border border-border bg-card/50 backdrop-blur-sm">
          <form className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first-name">First name</Label>
                <Input id="first-name" className="bg-black/20 border-white/10" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last-name">Last name</Label>
                <Input id="last-name" className="bg-black/20 border-white/10" />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" className="bg-black/20 border-white/10" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" className="bg-black/20 border-white/10" />
            </div>
            
            <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">Sign Up</Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">Already have an account? </span>
            <Link href="/auth/login"><span className="text-primary hover:underline font-medium cursor-pointer">Sign in</span></Link>
          </div>
        </div>
      </div>
    </div>
  );
}
