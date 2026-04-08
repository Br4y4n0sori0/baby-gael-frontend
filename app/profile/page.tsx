"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AppShell } from "@/components/layout/AppShell";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAppStore } from "@/lib/store";
import { babiesApi } from "@/lib/api";
import { babyAge, formatDate } from "@/lib/utils";
import { Check, Edit2 } from "lucide-react";
import { parseISO } from "date-fns";

export default function ProfilePage() {
  const { selectedBabyId, setSelectedBabyId } = useAppStore();
  const qc = useQueryClient();

  const { data: babies, isLoading: babiesLoading } = useQuery({
    queryKey: ["babies"],
    queryFn: babiesApi.list,
  });

  const { data: baby, isLoading } = useQuery({
    queryKey: ["baby", selectedBabyId],
    queryFn: () => babiesApi.get(selectedBabyId!),
    enabled: !!selectedBabyId,
  });

  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", birth_date: "", birth_weight_grams: "", birth_height_cm: "" });

  const updateMutation = useMutation({
    mutationFn: () =>
      babiesApi.update(selectedBabyId!, {
        name: form.name || undefined,
        birth_date: form.birth_date || undefined,
        birth_weight_grams: form.birth_weight_grams ? Number(form.birth_weight_grams) : undefined,
        birth_height_cm: form.birth_height_cm ? Number(form.birth_height_cm) : undefined,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["baby", selectedBabyId] });
      qc.invalidateQueries({ queryKey: ["babies"] });
      setEditing(false);
    },
  });

  if (isLoading || babiesLoading) {
    return (
      <AppShell>
        <div className="px-4 pt-6 space-y-4">
          <Skeleton className="h-24 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
      </AppShell>
    );
  }

  const startEdit = () => {
    if (baby) {
      setForm({
        name: baby.name,
        birth_date: baby.birth_date,
        birth_weight_grams: String(baby.birth_weight_grams || ""),
        birth_height_cm: String(baby.birth_height_cm || ""),
      });
    }
    setEditing(true);
  };

  return (
    <AppShell>
      <div className="px-4 pt-6 space-y-4">
        <h1 className="text-lg font-bold text-gray-900">Perfil</h1>

        {/* Baby switcher */}
        {babies && babies.length > 1 && (
          <div className="card p-4">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Bebés
            </p>
            <div className="space-y-2">
              {babies.map((b) => (
                <button
                  key={b.id}
                  onClick={() => setSelectedBabyId(b.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors ${
                    b.id === selectedBabyId
                      ? "bg-primary-50 border border-primary-200"
                      : "hover:bg-gray-50"
                  }`}
                >
                  <span className="text-2xl">👶</span>
                  <div className="flex-1 text-left">
                    <p className="font-medium text-gray-800">{b.name}</p>
                    <p className="text-xs text-gray-400">{babyAge(b.birth_date)}</p>
                  </div>
                  {b.id === selectedBabyId && <Check size={16} className="text-primary-600" />}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Baby info */}
        {baby && (
          <div className="card p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-2xl bg-primary-100 flex items-center justify-center text-3xl">
                  👶
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900">{baby.name}</h2>
                  <p className="text-sm text-gray-500">{babyAge(baby.birth_date)}</p>
                </div>
              </div>
              <button
                onClick={editing ? () => setEditing(false) : startEdit}
                className="p-2 rounded-xl hover:bg-gray-100"
              >
                <Edit2 size={18} className="text-gray-500" />
              </button>
            </div>

            {!editing ? (
              <div className="grid grid-cols-2 gap-3">
                <InfoItem label="Fecha de nacimiento" value={formatDate(baby.birth_date)} />
                <InfoItem
                  label="Peso al nacer"
                  value={baby.birth_weight_grams ? `${baby.birth_weight_grams}g` : "-"}
                />
                <InfoItem
                  label="Talla al nacer"
                  value={baby.birth_height_cm ? `${baby.birth_height_cm}cm` : "-"}
                />
              </div>
            ) : (
              <div className="space-y-3">
                <InputField
                  label="Nombre"
                  value={form.name}
                  onChange={(v) => setForm((f) => ({ ...f, name: v }))}
                />
                <InputField
                  label="Fecha de nacimiento"
                  type="date"
                  value={form.birth_date}
                  onChange={(v) => setForm((f) => ({ ...f, birth_date: v }))}
                />
                <div className="grid grid-cols-2 gap-3">
                  <InputField
                    label="Peso al nacer (g)"
                    type="number"
                    value={form.birth_weight_grams}
                    onChange={(v) => setForm((f) => ({ ...f, birth_weight_grams: v }))}
                  />
                  <InputField
                    label="Talla (cm)"
                    type="number"
                    value={form.birth_height_cm}
                    onChange={(v) => setForm((f) => ({ ...f, birth_height_cm: v }))}
                  />
                </div>
                <button
                  onClick={() => updateMutation.mutate()}
                  disabled={updateMutation.isPending}
                  className="w-full bg-primary-600 text-white rounded-xl py-2.5 font-semibold text-sm disabled:opacity-60"
                >
                  {updateMutation.isPending ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* Add new baby */}
        <AddBabyCard onCreated={(id) => { setSelectedBabyId(id); qc.invalidateQueries({ queryKey: ["babies"] }); }} />
      </div>
    </AppShell>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-50 rounded-xl p-3">
      <p className="text-xs text-gray-400">{label}</p>
      <p className="font-semibold text-gray-800 text-sm mt-0.5">{value}</p>
    </div>
  );
}

function InputField({
  label, value, onChange, type = "text"
}: {
  label: string; value: string; onChange: (v: string) => void; type?: string;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-400"
      />
    </div>
  );
}

function AddBabyCard({ onCreated }: { onCreated: (id: number) => void }) {
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name: "", birth_date: "" });

  const mutation = useMutation({
    mutationFn: () => babiesApi.create({ name: form.name, birth_date: form.birth_date }),
    onSuccess: (baby) => {
      onCreated(baby.id);
      setShow(false);
      setForm({ name: "", birth_date: "" });
    },
  });

  if (!show) {
    return (
      <button
        onClick={() => setShow(true)}
        className="w-full card p-4 text-center text-primary-600 font-medium text-sm hover:bg-primary-50 transition-colors"
      >
        + Agregar otro bebé
      </button>
    );
  }

  return (
    <div className="card p-4 space-y-3">
      <h3 className="font-semibold text-gray-800">Nuevo bebé</h3>
      <InputField label="Nombre" value={form.name} onChange={(v) => setForm((f) => ({ ...f, name: v }))} />
      <InputField label="Fecha de nacimiento" type="date" value={form.birth_date} onChange={(v) => setForm((f) => ({ ...f, birth_date: v }))} />
      <div className="flex gap-2">
        <button onClick={() => setShow(false)} className="flex-1 py-2 rounded-xl border border-gray-200 text-sm font-medium text-gray-600">
          Cancelar
        </button>
        <button
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending || !form.name || !form.birth_date}
          className="flex-1 py-2 rounded-xl bg-primary-600 text-white text-sm font-medium disabled:opacity-60"
        >
          {mutation.isPending ? "..." : "Crear"}
        </button>
      </div>
    </div>
  );
}
