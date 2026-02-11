import { useQuery } from '@tanstack/react-query';

export function useAffiliates(category?: string) {
  return useQuery({
    queryKey: ['/api/affiliates', category],
    queryFn: async () => {
      const url = category 
        ? `/api/affiliates?category=${encodeURIComponent(category)}`
        : '/api/affiliates';
      const res = await fetch(url, { credentials: 'include' });
      if (!res.ok) {
        throw new Error('Failed to fetch affiliates');
      }
      return res.json();
    },
  });
}

