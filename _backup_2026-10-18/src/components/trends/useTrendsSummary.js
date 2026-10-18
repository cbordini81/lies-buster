import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function useTrendsSummary(total, countLoading) {
  return useQuery({
    queryKey: ["features-summary", total],
    enabled: !countLoading,
    queryFn: async () => {
      const result = await base44.entities.Analysis.aggregate({
        avg: ["truth_score", "deceit_score"],
        min: "created_date",
        max: "created_date",
      });
      return result.rows[0] ?? null;
    },
    staleTime: 60000,
    refetchOnWindowFocus: false,
  });
}