import React from 'react';
import { Link } from 'wouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import vibeKitLogo from '@assets/generated_images/vibekit_logo_abstract_futuristic.png';

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8">
        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center border border-primary/30 mb-6 overflow-hidden">
             <img src={vibeKitLogo} alt="VibeKit" className="w-full h-full object-cover" />
          </div>
          <h2 className="text-3xl font-bold tracking-tight">Welcome back</h2>
          <p className="text-muted-foreground mt-2">Sign in to your VibeKit account</p>
        </div>

        <div className="glass-card p-8 rounded-xl border border-border bg-card/50 backdrop-blur-sm">
          <form className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" placeholder="you@example.com" className="bg-black/20 border-white/10" />
            </div>
            <div className="space-y-2">
              <div className="flex justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="/auth/forgot-password"><span className="text-xs text-primary hover:underline cursor-pointer">Forgot password?</span></Link>
              </div>
              <Input id="password" type="password" className="bg-black/20 border-white/10" />
            </div>
            
            <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">Sign In</Button>
          </form>

          <div className="mt-6 text-center text-sm">
            <span className="text-muted-foreground">Don't have an account? </span>
            <Link href="/auth/register"><span className="text-primary hover:underline font-medium cursor-pointer">Sign up</span></Link>
          </div>
        </div>
      </div>
    </div>
  );
}
