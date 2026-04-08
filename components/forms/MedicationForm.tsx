"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { medicationApi, MedicationUnit } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

const UNITS: MedicationUnit[] = ["ml", "mg", "drops"];
const UNIT_LABELS: Record<MedicationUnit, string> = { ml: "ml", mg: "mg", drops: "gotas" };

export function MedicationForm() {
  const router = useRouter();
  const qc = useQueryClient();
  const { selectedBabyId } = useAppStore();

  const [form, setForm] = useState({
    medication_name: "",
    dose: "",
    unit: "ml" as MedicationUnit,
    notes: "",
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      medicationApi.create(selectedBabyId!, {
        time: new Date().toISOString(),
        medication_name: form.medication_name,
        dose: Number(form.dose),
        unit: form.unit,
        notes: form.notes || undefined,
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
        <h1 className="text-lg font-bold text-gray-900">💊 Registrar medicamento</h1>
      </div>

      <div className="card p-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nombre del medicamento *
          </label>
          <input
            type="text"
            placeholder="Ej: Vitamina D, Paracetamol..."
            value={form.medication_name}
            onChange={(e) => setForm((f) => ({ ...f, medication_name: e.target.value }))}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2"
            style={{ "--tw-ring-color": "#378ADD" } as React.CSSProperties}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dosis</label>
            <input
              type="number"
              step="0.1"
              placeholder="0.5"
              value={form.dose}
              onChange={(e) => setForm((f) => ({ ...f, dose: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Unidad</label>
            <div className="flex gap-1">
              {UNITS.map((u) => (
                <button
                  key={u}
                  onClick={() => setForm((f) => ({ ...f, unit: u }))}
                  className={`flex-1 py-3 rounded-xl border-2 text-xs font-medium transition-colors ${
                    form.unit === u
                      ? "border-blue-400 bg-blue-50 text-blue-700"
                      : "border-gray-100 bg-white text-gray-600"
                  }`}
                >
                  {UNIT_LABELS[u]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
          <textarea
            placeholder="Motivo, instrucciones..."
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            rows={2}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none resize-none"
          />
        </div>
      </div>

      <button
        onClick={() => saveMutation.mutate()}
        disabled={saveMutation.isPending || !form.medication_name || !form.dose}
        className="w-full text-white rounded-xl py-3 font-semibold text-sm disabled:opacity-60"
        style={{ backgroundColor: "#378ADD" }}
      >
        {saveMutation.isPending ? "Guardando..." : "Guardar medicamento"}
      </button>
    </div>
  );
}
