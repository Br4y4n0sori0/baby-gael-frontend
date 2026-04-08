"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { babiesApi } from "@/lib/api";
import { useAppStore } from "@/lib/store";

export default function OnboardingPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { setSelectedBabyId } = useAppStore();

  const [form, setForm] = useState({
    name: "",
    birth_date: "",
    birth_weight_grams: "",
    birth_height_cm: "",
  });

  const mutation = useMutation({
    mutationFn: () =>
      babiesApi.create({
        name: form.name,
        birth_date: form.birth_date,
        birth_weight_grams: form.birth_weight_grams ? Number(form.birth_weight_grams) : undefined,
        birth_height_cm: form.birth_height_cm ? Number(form.birth_height_cm) : undefined,
      }),
    onSuccess: (baby) => {
      qc.invalidateQueries({ queryKey: ["babies"] });
      setSelectedBabyId(baby.id);
      router.replace("/dashboard");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.birth_date) return;
    mutation.mutate();
  };

  return (
    <div className="min-h-screen flex flex-col justify-center px-6 py-10 bg-gradient-to-b from-primary-50 to-white">
      <div className="text-center mb-8">
        <div className="text-6xl mb-3">👶</div>
        <h1 className="text-2xl font-bold text-primary-600">BabyTracker</h1>
        <p className="text-gray-500 mt-1 text-sm">Registra el cuidado de tu bebé</p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <h2 className="font-semibold text-gray-800 text-lg">Crea el perfil del bebé</h2>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nombre del bebé *
          </label>
          <input
            type="text"
            placeholder="Ej: Gael"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Fecha de nacimiento *
          </label>
          <input
            type="date"
            value={form.birth_date}
            onChange={(e) => setForm((f) => ({ ...f, birth_date: e.target.value }))}
            className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Peso al nacer (g)
            </label>
            <input
              type="number"
              placeholder="3200"
              value={form.birth_weight_grams}
              onChange={(e) => setForm((f) => ({ ...f, birth_weight_grams: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Talla al nacer (cm)
            </label>
            <input
              type="number"
              step="0.1"
              placeholder="50"
              value={form.birth_height_cm}
              onChange={(e) => setForm((f) => ({ ...f, birth_height_cm: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
            />
          </div>
        </div>

        {mutation.isError && (
          <p className="text-red-500 text-sm">Error al crear el perfil. Intenta de nuevo.</p>
        )}

        <button
          type="submit"
          disabled={mutation.isPending}
          className="w-full bg-primary-600 text-white rounded-xl py-3 font-semibold text-sm disabled:opacity-60 hover:bg-primary-700 transition-colors"
        >
          {mutation.isPending ? "Creando..." : "Comenzar →"}
        </button>
      </form>
    </div>
  );
}
