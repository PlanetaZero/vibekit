import React from 'react';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { PricingCard } from '@/components/ui/PricingCard';
import { Briefcase } from 'lucide-react';

export default function Services() {
  const plans = [
    {
      name: "Free",
      price: "$0",
      description: "For personal hobby projects.",
      features: ["Access to free templates", "Community support", "Basic guides", "1 Project"]
    },
    {
      name: "Pro",
      price: "$29",
      description: "For serious developers.",
      features: ["All templates included", "Priority support", "Advanced courses", "Unlimited Projects", "Private Discord"],
      popular: true
    },
    {
      name: "Business",
      price: "$99",
      description: "For teams and agencies.",
      features: ["Team license", "1:1 Consultation", "Custom component requests", "Audit & Code Review", "White-labeling"]
    }
  ];

  return (
    <MainShell>
      <SectionHeader 
        title="Services & Pricing" 
        description="Choose the plan that fits your needs."
        icon={Briefcase}
      />
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
        {plans.map((plan, i) => (
          <PricingCard key={i} plan={plan} />
        ))}
      </div>

      <div className="mt-20 border-t border-border pt-10">
        <h2 className="text-2xl font-bold mb-6 text-center">Custom Services</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
          <div className="p-6 rounded-xl bg-card border border-border">
             <h3 className="text-xl font-bold mb-2">App in 48h</h3>
             <p className="text-muted-foreground mb-4">We build your MVP in just 48 hours using Vibe Coding techniques.</p>
             <button className="text-primary font-medium hover:underline">Learn more &rarr;</button>
          </div>
          <div className="p-6 rounded-xl bg-card border border-border">
             <h3 className="text-xl font-bold mb-2">1:1 Mentorship</h3>
             <p className="text-muted-foreground mb-4">Direct access to our experts to unblock your development.</p>
             <button className="text-primary font-medium hover:underline">Book a call &rarr;</button>
          </div>
        </div>
      </div>
    </MainShell>
  );
}
