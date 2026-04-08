"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { sleepApi, SleepType, SleepLocation } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { formatStopwatch, SLEEP_LOCATION_LABELS } from "@/lib/utils";
import { useTimer } from "@/hooks/useTimer";
import { Play, Square, ChevronLeft } from "lucide-react";
import Link from "next/link";

const SLEEP_TYPES: { type: SleepType; label: string }[] = [
  { type: "nap", label: "Siesta" },
  { type: "night", label: "Noche" },
];

const LOCATIONS: { loc: SleepLocation; emoji: string }[] = [
  { loc: "crib", emoji: "🛏️" },
  { loc: "stroller", emoji: "🛺" },
  { loc: "arms", emoji: "🤗" },
  { loc: "carrier", emoji: "👶" },
  { loc: "other", emoji: "🏠" },
];

export function SleepForm() {
  const router = useRouter();
  const qc = useQueryClient();
  const { selectedBabyId, activeTimers, addTimer, removeTimer } = useAppStore();

  const [sleepType, setSleepType] = useState<SleepType>("nap");
  const [location, setLocation] = useState<SleepLocation>("crib");
  const [notes, setNotes] = useState("");

  const activeTimer = activeTimers.find((t) => t.type === "sleep");
  const elapsed = useTimer(activeTimer?.startTime || null);

  const startMutation = useMutation({
    mutationFn: () => sleepApi.start(selectedBabyId!, sleepType, location),
    onSuccess: (session) => {
      addTimer({
        sessionId: session.id,
        type: "sleep",
        startTime: session.start_time,
        sleepType,
        sleepLocation: location,
      });
    },
  });

  const stopMutation = useMutation({
    mutationFn: () =>
      sleepApi.stop(selectedBabyId!, activeTimer!.sessionId, notes || undefined),
    onSuccess: () => {
      removeTimer(activeTimer!.sessionId);
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["timeline"] });
      router.push("/dashboard");
    },
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      sleepApi.create(selectedBabyId!, {
        start_time: new Date().toISOString(),
        sleep_type: sleepType,
        location,
        notes: notes || undefined,
      }),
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
        <h1 className="text-lg font-bold text-gray-900">😴 Registrar sueño</h1>
      </div>

      {/* Type */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Tipo</p>
        <div className="flex gap-2">
          {SLEEP_TYPES.map(({ type, label }) => (
            <button
              key={type}
              onClick={() => setSleepType(type)}
              disabled={!!activeTimer}
              className={`flex-1 py-3 rounded-xl border-2 text-sm font-medium transition-colors ${
                sleepType === type
                  ? "border-teal-500 bg-teal-50 text-teal-700"
                  : "border-gray-100 bg-white text-gray-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Location */}
      <div>
        <p className="text-sm font-medium text-gray-700 mb-2">Lugar</p>
        <div className="flex gap-2 flex-wrap">
          {LOCATIONS.map(({ loc, emoji }) => (
            <button
              key={loc}
              onClick={() => setLocation(loc)}
              disabled={!!activeTimer}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-sm transition-colors ${
                location === loc
                  ? "border-teal-500 bg-teal-50 text-teal-700"
                  : "border-gray-100 bg-white text-gray-600"
              }`}
            >
              <span>{emoji}</span>
              <span>{SLEEP_LOCATION_LABELS[loc]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Timer */}
      <div className="card p-5 text-center" style={{ borderColor: "#1D9E75" }}>
        <p className="text-5xl font-mono font-bold text-gray-900 mb-4">
          {formatStopwatch(activeTimer ? elapsed : 0)}
        </p>
        {!activeTimer ? (
          <button
            onClick={() => startMutation.mutate()}
            disabled={startMutation.isPending}
            className="w-full text-white rounded-xl py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
            style={{ backgroundColor: "#1D9E75" }}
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

      {/* Notes */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
        <textarea
          placeholder="Notas adicionales..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 resize-none"
          style={{ "--tw-ring-color": "#1D9E75" } as React.CSSProperties}
        />
      </div>

      {!activeTimer && (
        <button
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
          className="w-full border rounded-xl py-3 font-medium text-sm disabled:opacity-60"
          style={{ borderColor: "#1D9E75", color: "#1D9E75" }}
        >
          {saveMutation.isPending ? "Guardando..." : "Guardar sin temporizador"}
        </button>
      )}
    </div>
  );
}
