"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { growthApi } from "@/lib/api";
import { useAppStore } from "@/lib/store";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";

export function GrowthForm() {
  const router = useRouter();
  const qc = useQueryClient();
  const { selectedBabyId } = useAppStore();

  const [form, setForm] = useState({
    date: format(new Date(), "yyyy-MM-dd"),
    weight_grams: "",
    height_cm: "",
    head_circumference_cm: "",
    notes: "",
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      growthApi.create(selectedBabyId!, {
        date: form.date,
        weight_grams: form.weight_grams ? Number(form.weight_grams) : undefined,
        height_cm: form.height_cm ? Number(form.height_cm) : undefined,
        head_circumference_cm: form.head_circumference_cm ? Number(form.head_circumference_cm) : undefined,
        notes: form.notes || undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["growth-chart"] });
      qc.invalidateQueries({ queryKey: ["timeline"] });
      router.push("/stats");
    },
  });

  return (
    <div className="px-4 pt-4 space-y-4">
      <div className="flex items-center gap-3">
        <Link href="/dashboard" className="p-2 rounded-xl hover:bg-gray-100">
          <ChevronLeft size={20} />
        </Link>
        <h1 className="text-lg font-bold text-gray-900">📏 Registrar medidas</h1>
      </div>

      <div className="card p-4 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2"
            style={{ "--tw-ring-color": "#BA7517" } as React.CSSProperties}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Peso (g)</label>
            <input
              type="number"
              placeholder="4350"
              value={form.weight_grams}
              onChange={(e) => setForm((f) => ({ ...f, weight_grams: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Talla (cm)</label>
            <input
              type="number"
              step="0.1"
              placeholder="54"
              value={form.height_cm}
              onChange={(e) => setForm((f) => ({ ...f, height_cm: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Perímetro cefálico (cm)
          </label>
          <input
            type="number"
            step="0.1"
            placeholder="36"
            value={form.head_circumference_cm}
            onChange={(e) => setForm((f) => ({ ...f, head_circumference_cm: e.target.value }))}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Notas</label>
          <textarea
            placeholder="Control médico, observaciones..."
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
            rows={2}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none resize-none"
          />
        </div>
      </div>

      <button
        onClick={() => saveMutation.mutate()}
        disabled={saveMutation.isPending}
        className="w-full text-white rounded-xl py-3 font-semibold text-sm disabled:opacity-60"
        style={{ backgroundColor: "#BA7517" }}
      >
        {saveMutation.isPending ? "Guardando..." : "Guardar medidas"}
      </button>
    </div>
  );
}
