"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { feedingApi, dashboardApi, FeedingType } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { formatStopwatch, FEEDING_LABELS, timeAgo } from "@/lib/utils";
import { useTimer } from "@/hooks/useTimer";
import { Play, Square, ChevronLeft } from "lucide-react";
import Link from "next/link";

const TYPES: { type: FeedingType; label: string; emoji: string }[] = [
  { type: "breast_left", label: "Pecho Izq.", emoji: "🤱" },
  { type: "breast_right", label: "Pecho Der.", emoji: "🤱" },
  { type: "bottle", label: "Biberón", emoji: "🍼" },
  { type: "formula", label: "Fórmula", emoji: "🥛" },
];

export function FeedingForm() {
  const router = useRouter();
  const qc = useQueryClient();
  const { selectedBabyId, activeTimers, addTimer, removeTimer } = useAppStore();

  const [selectedType, setSelectedType] = useState<FeedingType>("breast_left");
  const [amountMl, setAmountMl] = useState("");
  const [notes, setNotes] = useState("");

  // Check for active feeding timer
  const activeTimer = activeTimers.find((t) => t.type === "feeding");
  const elapsed = useTimer(activeTimer?.startTime || null);

  const { data: dash } = useQuery({
    queryKey: ["dashboard", selectedBabyId],
    queryFn: () => dashboardApi.get(selectedBabyId!),
    enabled: !!selectedBabyId,
  });

  const startMutation = useMutation({
    mutationFn: () => feedingApi.start(selectedBabyId!, selectedType),
    onSuccess: (session) => {
      addTimer({
        sessionId: session.id,
        type: "feeding",
        startTime: session.start_time,
        feedingType: selectedType,
      });
    },
  });

  const stopMutation = useMutation({
    mutationFn: () =>
      feedingApi.stop(
        selectedBabyId!,
        activeTimer!.sessionId,
        amountMl ? Number(amountMl) : undefined,
        notes || undefined
      ),
    onSuccess: () => {
      removeTimer(activeTimer!.sessionId);
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["timeline"] });
      router.push("/dashboard");
    },
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      feedingApi.create(selectedBabyId!, {
        type: selectedType,
        start_time: new Date().toISOString(),
        amount_ml: amountMl ? Number(amountMl) : undefined,
        notes: notes || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["timeline"] });
      router.push("/dashboard");
    },
  });

  const showAmount = selectedType === "bottle" || selectedType === "formula";

  return (
    <div className="px-4 pt-4 space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href="/dashboard" className="p-2 rounded-xl hover:bg-gray-100">
          <ChevronLeft size={20} />
        </Link>
        <h1 className="text-lg font-bold text-gray-900">🍼 Registrar toma</h1>
      </div>

      {/* Last feeding indicator */}
      {dash?.last_feeding && (
        <div className="bg-purple-50 rounded-xl px-4 py-2 text-xs text-purple-700">
          Última toma: {timeAgo(dash.last_feeding.start_time)} en{" "}
          <span className="font-semibold">{FEEDING_LABELS[dash.last_feeding.type]}</span>
        </div>
      )}

      {/* Type selector */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Tipo de toma</p>
        <div className="grid grid-cols-2 gap-2">
          {TYPES.map(({ type, label, emoji }) => (
            <button
              key={type}
              onClick={() => setSelectedType(type)}
              disabled={!!activeTimer}
              className={`p-3 rounded-xl border-2 flex items-center gap-2 transition-colors ${
                selectedType === type
                  ? "border-primary-500 bg-primary-50 text-primary-700"
                  : "border-gray-100 bg-white text-gray-700 hover:border-gray-200"
              }`}
            >
              <span className="text-xl">{emoji}</span>
              <span className="text-sm font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Timer */}
      <div className="card p-5 text-center">
        <p className="text-5xl font-mono font-bold text-gray-900 mb-4">
          {formatStopwatch(activeTimer ? elapsed : 0)}
        </p>
        {!activeTimer ? (
          <button
            onClick={() => startMutation.mutate()}
            disabled={startMutation.isPending}
            className="w-full bg-primary-600 text-white rounded-xl py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Play size={18} /> Iniciar
          </button>
        ) : (
          <button
            onClick={() => stopMutation.mutate()}
            disabled={stopMutation.isPending}
            className="w-full bg-red-500 text-white rounded-xl py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Square size={18} fill="white" /> Detener
          </button>
        )}
      </div>

      {/* Amount (for bottle/formula) */}
      {showAmount && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Cantidad (ml)
          </label>
          <input
            type="number"
            placeholder="90"
            value={amountMl}
            onChange={(e) => setAmountMl(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
          />
        </div>
      )}

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Notas (opcional)
        </label>
        <textarea
          placeholder="Notas adicionales..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400 resize-none"
        />
      </div>

      {/* Save without timer */}
      {!activeTimer && (
        <button
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
          className="w-full border border-primary-300 text-primary-600 rounded-xl py-3 font-medium text-sm disabled:opacity-60 hover:bg-primary-50"
        >
          {saveMutation.isPending ? "Guardando..." : "Guardar sin temporizador"}
        </button>
      )}
    </div>
  );
}
