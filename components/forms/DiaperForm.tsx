"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { diaperApi, DiaperType } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

const TYPES: { type: DiaperType; label: string; emoji: string; color: string }[] = [
  { type: "wet", label: "Mojado", emoji: "💧", color: "border-blue-400 bg-blue-50 text-blue-700" },
  { type: "dirty", label: "Caca", emoji: "💩", color: "border-amber-400 bg-amber-50 text-amber-700" },
  { type: "both", label: "Ambos", emoji: "🔄", color: "border-orange-400 bg-orange-50 text-orange-700" },
  { type: "dry", label: "Seco", emoji: "✨", color: "border-gray-300 bg-gray-50 text-gray-600" },
];

const COLORS = ["amarillo", "verde", "marrón", "negro", "rojo", "blanco"];

export function DiaperForm() {
  const router = useRouter();
  const qc = useQueryClient();
  const { selectedBabyId } = useAppStore();

  const [diaperType, setDiaperType] = useState<DiaperType>("wet");
  const [color, setColor] = useState("");
  const [consistency, setConsistency] = useState("");
  const [notes, setNotes] = useState("");

  const saveMutation = useMutation({
    mutationFn: () =>
      diaperApi.create(selectedBabyId!, {
        time: new Date().toISOString(),
        type: diaperType,
        color: color || undefined,
        consistency: consistency || undefined,
        notes: notes || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["dashboard"] });
      qc.invalidateQueries({ queryKey: ["timeline"] });
      router.push("/dashboard");
    },
  });

  const showDirtyOptions = diaperType === "dirty" || diaperType === "both";

  return (
    <div className="px-4 pt-4 space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/dashboard" className="p-2 rounded-xl hover:bg-gray-100">
          <ChevronLeft size={20} />
        </Link>
        <h1 className="text-lg font-bold text-gray-900">💩 Registrar pañal</h1>
      </div>

      {/* Type */}
      <div className="grid grid-cols-2 gap-2">
        {TYPES.map(({ type, label, emoji, color: cls }) => (
          <button
            key={type}
            onClick={() => setDiaperType(type)}
            className={`p-4 rounded-xl border-2 flex flex-col items-center gap-1 transition-colors ${
              diaperType === type ? cls : "border-gray-100 bg-white text-gray-600"
            }`}
          >
            <span className="text-2xl">{emoji}</span>
            <span className="text-sm font-medium">{label}</span>
          </button>
        ))}
      </div>

      {/* Dirty options */}
      {showDirtyOptions && (
        <>
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Color</p>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c}
                  onClick={() => setColor(color === c ? "" : c)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                    color === c
                      ? "bg-amber-100 border-amber-400 text-amber-700"
                      : "bg-gray-50 border-gray-200 text-gray-600"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Consistencia
            </label>
            <input
              type="text"
              placeholder="Ej: líquida, pastosa, sólida..."
              value={consistency}
              onChange={(e) => setConsistency(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-amber-300"
            />
          </div>
        </>
      )}

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
        <textarea
          placeholder="Notas adicionales..."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none resize-none"
        />
      </div>

      <button
        onClick={() => saveMutation.mutate()}
        disabled={saveMutation.isPending}
        className="w-full rounded-xl py-3 font-semibold text-sm text-white disabled:opacity-60"
        style={{ backgroundColor: "#D85A30" }}
      >
        {saveMutation.isPending ? "Guardando..." : "Guardar pañal"}
      </button>
    </div>
  );
}
