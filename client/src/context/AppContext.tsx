import React, { createContext, useContext, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isUnauthorizedError } from '@/lib/authUtils';

interface FavoriteItem {
  id: string;
  [key: string]: any;
}

interface AppContextType {
  favorites: FavoriteItem[];
  toggleFavorite: (item: FavoriteItem) => void;
  isFavorite: (id: string) => boolean;
  isLoading: boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const queryClient = useQueryClient();

  // Fetch favorites from backend if authenticated
  const { data: backendFavorites = [], isLoading: favoritesLoading } = useQuery<any[]>({
    queryKey: ['/api/favorites'],
    enabled: isAuthenticated,
    retry: false,
  });

  // Add favorite mutation
  const addFavoriteMutation = useMutation({
    mutationFn: async (item: FavoriteItem) => {
      const response = await fetch('/api/favorites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          itemId: item.id,
          itemType: item.type || 'general',
          itemData: item,
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`${response.status}: ${error}`);
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/favorites'] });
      toast({
        description: "Added to favorites",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/auth/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to add favorite",
        variant: "destructive",
      });
    },
  });

  // Remove favorite mutation
  const removeFavoriteMutation = useMutation({
    mutationFn: async (itemId: string) => {
      const response = await fetch(`/api/favorites/${itemId}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`${response.status}: ${error}`);
      }

      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/favorites'] });
      toast({
        description: "Removed from favorites",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/auth/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to remove favorite",
        variant: "destructive",
      });
    },
  });

  const toggleFavorite = (item: FavoriteItem) => {
    if (!isAuthenticated) {
      toast({
        title: "Sign in required",
        description: "Please sign in to save favorites",
        action: (
          <button
            onClick={() => window.location.href = "/api/login"}
            className="px-3 py-1 bg-primary text-primary-foreground rounded text-sm"
          >
            Sign In
          </button>
        ),
      });
      return;
    }

    const exists = backendFavorites.some((f: any) => f.itemId === item.id);
    
    if (exists) {
      removeFavoriteMutation.mutate(item.id);
    } else {
      addFavoriteMutation.mutate(item);
    }
  };

  const isFavorite = (id: string) => {
    if (!isAuthenticated) return false;
    return backendFavorites.some((f: any) => f.itemId === id);
  };

  // Convert backend favorites to frontend format
  const favorites = backendFavorites.map((f: any) => f.itemData);

  return (
    <AppContext.Provider value={{ 
      favorites, 
      toggleFavorite, 
      isFavorite,
      isLoading: authLoading || favoritesLoading,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
