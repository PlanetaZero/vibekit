import React from 'react';
import { useLocation, Link } from 'wouter';
import { Home, Book, Wrench, Link as LinkIcon, Library, Code2, ShoppingCart, GraduationCap, Briefcase, Star, Settings, LogOut } from "lucide-react";
import { cn } from '@/lib/utils';
import { navigation } from '@/lib/data';
import vibeKitLogo from '@assets/generated_images/vibekit_logo_abstract_futuristic.png';

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const [location] = useLocation();

  return (
    <div className={cn("w-64 bg-sidebar border-r border-sidebar-border flex flex-col h-screen sticky top-0", className)}>
      <div className="h-16 flex items-center px-6 border-b border-sidebar-border">
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center border border-primary/30 group-hover:border-primary/60 transition-colors overflow-hidden">
             <img src={vibeKitLogo} alt="VibeKit" className="w-full h-full object-cover" />
          </div>
          <span className="font-bold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/70 group-hover:to-primary transition-all">
            VibeKit
          </span>
        </Link>
      </div>

      <div className="flex-1 py-6 px-3 space-y-1 overflow-y-auto scrollbar-none">
        <div className="px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Platform
        </div>
        
        {navigation.map((item) => {
          const isActive = location === item.href;
          return (
            <Link key={item.name} href={item.href}>
              <div className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all duration-200 group cursor-pointer",
                isActive 
                  ? "bg-sidebar-accent text-sidebar-accent-foreground shadow-sm border border-white/5" 
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-foreground"
              )}>
                <item.icon className={cn(
                  "w-4 h-4 transition-colors",
                  isActive ? "text-primary" : "text-muted-foreground group-hover:text-primary/80"
                )} />
                {item.name}
                {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_2px_rgba(6,182,212,0.5)]" />}
              </div>
            </Link>
          );
        })}

        <div className="mt-8 px-3 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Account
        </div>
        
        <Link href="/settings">
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium text-sidebar-foreground hover:bg-sidebar-accent/50 hover:text-foreground transition-all cursor-pointer">
            <Settings className="w-4 h-4 text-muted-foreground" />
            Settings
          </div>
        </Link>
      </div>

      <div className="p-4 border-t border-sidebar-border bg-black/20">
        <Link href="/auth/login">
          <div className="flex items-center gap-3 p-2 rounded-md hover:bg-white/5 cursor-pointer transition-colors">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-500 flex items-center justify-center text-xs font-bold text-white">
              VK
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">Guest User</p>
              <p className="text-xs text-muted-foreground truncate">Sign in to sync</p>
            </div>
            <LogOut className="w-4 h-4 text-muted-foreground" />
          </div>
        </Link>
      </div>
    </div>
  );
}
