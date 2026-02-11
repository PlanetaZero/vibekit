import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { MainShell } from '@/components/layout/MainShell';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { TemplateCard } from '@/components/ui/TemplateCard';
import { ShoppingCart } from 'lucide-react';

interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  tags: string[];
  category: string;
  imageUrl?: string | null;
  isPurchased?: boolean;
}

interface ProductsResponse {
  data: Product[];
  pagination: {
    total: number;
    limit: number;
    offset: number;
    hasMore: boolean;
  };
}

export default function Marketplace() {
  const { data, isLoading, error } = useQuery<ProductsResponse>({
    queryKey: ['/api/marketplace/products'],
  });

  if (isLoading) {
    return (
      <MainShell>
        <SectionHeader 
          title="Marketplace" 
          description="Premium templates, UI kits, and resources."
          icon={ShoppingCart}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-64 bg-muted animate-pulse rounded-xl" />
          ))}
        </div>
      </MainShell>
    );
  }

  if (error) {
    return (
      <MainShell>
        <SectionHeader 
          title="Marketplace" 
          description="Premium templates, UI kits, and resources."
          icon={ShoppingCart}
        />
        <div className="text-center py-12">
          <p className="text-muted-foreground">Error loading products. Please try again later.</p>
        </div>
      </MainShell>
    );
  }

  const products = data?.data || [];

  return (
    <MainShell>
      <SectionHeader 
        title="Marketplace" 
        description="Premium templates, UI kits, and resources."
        icon={ShoppingCart}
      />
      {products.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No products available at the moment.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map(product => (
            <TemplateCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </MainShell>
  );
}
