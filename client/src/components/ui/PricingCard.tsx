import React from 'react';
import { cn } from '@/lib/utils';
import { Check } from 'lucide-react';
import { Button } from './button';

interface PricingCardProps {
  plan: {
    name: string;
    price: string;
    description: string;
    features: string[];
    popular?: boolean;
  };
}

export function PricingCard({ plan }: PricingCardProps) {
  return (
    <div className={cn(
      "relative rounded-2xl p-8 border flex flex-col h-full transition-all duration-300",
      plan.popular 
        ? "bg-primary/5 border-primary shadow-[0_0_30px_-10px_rgba(6,182,212,0.3)]" 
        : "bg-card border-border hover:border-primary/30"
    )}>
      {plan.popular && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full uppercase tracking-wider">
          Most Popular
        </div>
      )}

      <div className="mb-6">
        <h3 className="text-lg font-medium text-muted-foreground">{plan.name}</h3>
        <div className="mt-2 flex items-baseline gap-1">
          <span className="text-4xl font-bold text-foreground">{plan.price}</span>
          <span className="text-sm text-muted-foreground">/month</span>
        </div>
        <p className="mt-4 text-sm text-muted-foreground">{plan.description}</p>
      </div>

      <ul className="space-y-3 mb-8 flex-grow">
        {plan.features.map((feature, i) => (
          <li key={i} className="flex items-start gap-3 text-sm">
            <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
            <span className="text-foreground/80">{feature}</span>
          </li>
        ))}
      </ul>

      <Button 
        className={cn(
          "w-full",
          plan.popular ? "bg-primary hover:bg-primary/90 text-primary-foreground" : "bg-white/10 hover:bg-white/20 text-foreground"
        )}
      >
        Get Started
      </Button>
    </div>
  );
}
