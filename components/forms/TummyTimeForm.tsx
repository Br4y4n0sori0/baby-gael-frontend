"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { tummyApi } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { formatStopwatch } from "@/lib/utils";
import { useTimer } from "@/hooks/useTimer";
import { Play, Square, ChevronLeft } from "lucide-react";
import Link from "next/link";

export function TummyTimeForm() {
  const router = useRouter();
  const qc = useQueryClient();
  const { selectedBabyId, activeTimers, addTimer, removeTimer } = useAppStore();
  const [notes, setNotes] = useState("");

  const activeTimer = activeTimers.find((t) => t.type === "tummy_time");
  const elapsed = useTimer(activeTimer?.startTime || null);

  const startMutation = useMutation({
    mutationFn: () => tummyApi.start(selectedBabyId!),
    onSuccess: (session) => {
      addTimer({ sessionId: session.id, type: "tummy_time", startTime: session.start_time });
    },
  });

  const stopMutation = useMutation({
    mutationFn: () =>
      tummyApi.stop(selectedBabyId!, activeTimer!.sessionId, notes || undefined),
    onSuccess: () => {
      removeTimer(activeTimer!.sessionId);
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["timeline"] });
      router.push("/dashboard");
    },
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      tummyApi.create(selectedBabyId!, { start_time: new Date().toISOString(), notes: notes || undefined }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["timeline"] });
      router.push("/dashboard");
    },
  });

  return (
    <div className="px-4 pt-4 space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/dashboard" className="p-2 rounded-xl hover:bg-gray-100">
          <ChevronLeft size={20} />
        </Link>
        <h1 className="text-lg font-bold text-gray-900">🐣 Tummy Time</h1>
      </div>

      {/* Big timer */}
      <div className="card p-8 text-center" style={{ borderTop: "4px solid #639922" }}>
        <p className="text-6xl font-mono font-bold text-gray-900 mb-6">
          {formatStopwatch(activeTimer ? elapsed : 0)}
        </p>
        {!activeTimer ? (
          <button
            onClick={() => startMutation.mutate()}
            disabled={startMutation.isPending}
            className="w-full text-white rounded-xl py-4 font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-60"
            style={{ backgroundColor: "#639922" }}
          >
            <Play size={22} /> Iniciar
          </button>
        ) : (
          <button
            onClick={() => stopMutation.mutate()}
            disabled={stopMutation.isPending}
            className="w-full bg-red-500 text-white rounded-xl py-4 font-bold text-lg flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Square size={22} fill="white" /> Detener
          </button>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
        <textarea
          placeholder="Cómo fue el tummy time..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none resize-none"
        />
      </div>

      {!activeTimer && (
        <button
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
          className="w-full border rounded-xl py-3 font-medium text-sm disabled:opacity-60"
          style={{ borderColor: "#639922", color: "#639922" }}
        >
          {saveMutation.isPending ? "Guardando..." : "Guardar sin temporizador"}
        </button>
      )}
    </div>
  );
}
