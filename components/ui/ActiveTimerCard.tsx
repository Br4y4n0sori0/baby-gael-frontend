"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAppStore, ActiveTimer } from "@/lib/store";
import { feedingApi, sleepApi, tummyApi } from "@/lib/api";
import { useTimer } from "@/hooks/useTimer";
import { formatStopwatch, FEEDING_LABELS } from "@/lib/utils";
import { Square } from "lucide-react";

const TYPE_META: Record<string, { emoji: string; label: string; color: string }> = {
  feeding: { emoji: "🍼", label: "Toma", color: "bg-purple-50 border-purple-200" },
  sleep: { emoji: "😴", label: "Sueño", color: "bg-teal-50 border-teal-200" },
  tummy_time: { emoji: "🐣", label: "Tummy Time", color: "bg-green-50 border-green-200" },
};

export function ActiveTimerCard({ timer }: { timer: ActiveTimer }) {
  const elapsed = useTimer(timer.startTime);
  const qc = useQueryClient();
  const { removeTimer, selectedBabyId } = useAppStore();
  const meta = TYPE_META[timer.type];

  const stopMutation = useMutation({
    mutationFn: async () => {
      if (!selectedBabyId) return;
      if (timer.type === "feeding") {
        await feedingApi.stop(selectedBabyId, timer.sessionId);
      } else if (timer.type === "sleep") {
        await sleepApi.stop(selectedBabyId, timer.sessionId);
      } else {
        await tummyApi.stop(selectedBabyId, timer.sessionId);
      }
    },
    onSuccess: () => {
      removeTimer(timer.sessionId);
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  const subtitle =
    timer.type === "feeding" && timer.feedingType
      ? FEEDING_LABELS[timer.feedingType]
      : meta.label;

  return (
    <div className={`card border ${meta.color} p-4 flex items-center gap-3`}>
      <span className="text-2xl">{meta.emoji}</span>
      <div className="flex-1">
        <p className="font-semibold text-gray-800 text-sm">{subtitle}</p>
        <p className="text-2xl font-mono font-bold text-gray-900">
          {formatStopwatch(elapsed)}
        </p>
      </div>
      <button
        onClick={() => stopMutation.mutate()}
        disabled={stopMutation.isPending}
        className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 hover:bg-red-200 active:scale-95 transition-all disabled:opacity-50"
      >
        <Square size={16} fill="currentColor" />
      </button>
    </div>
  );
}
