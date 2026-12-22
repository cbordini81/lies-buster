import { useCallback } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

const COMMUNITIES_KEY = ["communities", "recent"];

export function useCommunities() {
  return useQuery({
    queryKey: COMMUNITIES_KEY,
    queryFn: async () => {
      const items = await base44.entities.Community.list("-created_date", 50);
      return items || [];
    },
    staleTime: 60 * 1000,
  });
}

export function usePrefetchCommunities() {
  const queryClient = useQueryClient();
  // Stable identity, so the home screen can warm the list from a one-time effect.
  return useCallback(() => queryClient.prefetchQuery({
    queryKey: COMMUNITIES_KEY,
    queryFn: async () => {
      const items = await base44.entities.Community.list("-created_date", 50);
      return items || [];
    },
    staleTime: 60 * 1000,
  }), [queryClient]);
}