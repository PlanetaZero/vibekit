import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import { FavoriteButton } from './FavoriteButton';
import { Tag } from './Tag';
import { Button } from './button';
import { ShoppingCart, Download, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface TemplateCardProps {
  product: {
    id: string;
    title: string;
    description: string;
    price: number;
    tags: string[];
    category: string;
    imageUrl?: string | null;
    isPurchased?: boolean;
  };
}

export function TemplateCard({ product }: TemplateCardProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);

  const purchaseMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/marketplace/products/${product.id}/purchase`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create purchase');
      }

      return response.json();
    },
    onSuccess: async (data) => {
      // Redirigir a página de checkout con Stripe
      // En producción, aquí integrarías Stripe Elements o redirigirías a checkout
      toast({
        title: "Redirecting to checkout...",
        description: "You will be redirected to complete your purchase.",
      });
      
      // Por ahora, mostrar mensaje de éxito
      // TODO: Integrar Stripe Checkout o Stripe Elements
      console.log('Purchase created:', data);
      setIsProcessing(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to start purchase",
        variant: "destructive",
      });
      setIsProcessing(false);
    },
  });

  const handlePurchase = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login required",
        description: "Please log in to purchase products.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 1000);
      return;
    }

    setIsProcessing(true);
    purchaseMutation.mutate();
  };

  const handleDownload = async () => {
    try {
      setIsProcessing(true);
      
      // Obtener URL de descarga desde el backend
      const response = await fetch(`/api/marketplace/purchases?status=completed`, {
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch purchases');
      }
      
      const purchases = await response.json();
      const purchase = purchases.find((p: any) => p.productId === product.id);
      
      if (!purchase) {
        throw new Error('Purchase not found');
      }
      
      // Obtener URL de descarga
      const downloadResponse = await fetch(`/api/marketplace/purchases/${purchase.id}/download`, {
        credentials: 'include',
      });
      
      if (!downloadResponse.ok) {
        throw new Error('Failed to get download URL');
      }
      
      const { downloadUrl } = await downloadResponse.json();
      
      if (downloadUrl) {
        // Abrir URL de descarga en nueva pestaña
        window.open(downloadUrl, '_blank');
        toast({
          title: "Download started",
          description: "Your download should start shortly.",
        });
      } else {
        throw new Error('Download URL not available');
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to download product",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const priceInDollars = (product.price / 100).toFixed(2);

  return (
    <div className="group relative glass-card rounded-xl overflow-hidden flex flex-col">
      <div className="absolute top-4 right-4 z-10">
        <FavoriteButton 
          item={{
            id: product.id,
            title: product.title,
            type: 'product',
          }} 
          className="bg-black/20 backdrop-blur-md text-white" 
        />
      </div>

      {/* Preview Image Placeholder */}
      <div className="h-48 w-full bg-muted relative overflow-hidden">
        {product.imageUrl ? (
          <img 
            src={product.imageUrl} 
            alt={product.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/20 font-bold text-4xl uppercase tracking-widest select-none">
            Preview
          </div>
        )}
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
           <Button variant="secondary" className="translate-y-4 group-hover:translate-y-0 transition-transform">
             View Demo
           </Button>
        </div>
      </div>

      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-bold text-lg truncate pr-2">{product.title}</h3>
          <span className="font-mono font-bold text-primary">${priceInDollars}</span>
        </div>
        
        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">{product.description}</p>
        
        <div className="flex flex-wrap gap-2 mt-auto">
          {product.tags.slice(0, 3).map(tag => (
            <Tag key={tag} variant="secondary" className="text-[10px]">{tag}</Tag>
          ))}
        </div>
        
        {product.isPurchased ? (
          <Button 
            className="w-full mt-4 gap-2" 
            onClick={handleDownload}
            variant="secondary"
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Loading...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" /> Download
              </>
            )}
          </Button>
        ) : (
          <Button 
            className="w-full mt-4 gap-2" 
            onClick={handlePurchase}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Processing...
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" /> Buy Now
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
