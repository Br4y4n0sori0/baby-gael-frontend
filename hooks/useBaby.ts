import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@/lib/store";
import { babiesApi } from "@/lib/api";

export function useBabies() {
  return useQuery({
    queryKey: ["babies"],
    queryFn: babiesApi.list,
  });
}

export function useSelectedBaby() {
  const { selectedBabyId } = useAppStore();
  return useQuery({
    queryKey: ["baby", selectedBabyId],
    queryFn: () => babiesApi.get(selectedBabyId!),
    enabled: !!selectedBabyId,
  });
}

export function useDashboard() {
  const { selectedBabyId } = useAppStore();
  const { dashboardApi } = require("@/lib/api");
  return useQuery({
    queryKey: ["dashboard", selectedBabyId],
    queryFn: () => dashboardApi.get(selectedBabyId!),
    enabled: !!selectedBabyId,
    refetchInterval: 30_000,
  });
}
