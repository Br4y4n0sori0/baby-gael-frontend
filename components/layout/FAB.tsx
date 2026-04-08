"use client";
import { useState } from "react";
import { Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

const QUICK_ACTIONS = [
  { label: "Toma", emoji: "🍼", type: "feeding" },
  { label: "Sueño", emoji: "😴", type: "sleep" },
  { label: "Pañal", emoji: "💩", type: "diaper" },
  { label: "Tummy Time", emoji: "🐣", type: "tummytime" },
  { label: "Medicamento", emoji: "💊", type: "medication" },
  { label: "Medidas", emoji: "📏", type: "growth" },
];

export function FAB() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  return (
    <>
      {/* Backdrop */}
      {open && (
        <div
          className="fixed inset-0 bg-black/30 z-40"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Bottom sheet */}
      {open && (
        <div className="fixed bottom-16 left-0 right-0 mx-auto w-full max-w-[430px] bg-white rounded-t-3xl z-50 px-4 pt-4 pb-6 shadow-2xl">
          <div className="w-10 h-1 bg-gray-200 rounded-full mx-auto mb-4" />
          <h3 className="font-semibold text-gray-800 mb-4 text-center">Registrar actividad</h3>
          <div className="grid grid-cols-3 gap-3">
            {QUICK_ACTIONS.map(({ label, emoji, type }) => (
              <button
                key={type}
                onClick={() => {
                  setOpen(false);
                  router.push(`/log/${type}`);
                }}
                className="flex flex-col items-center gap-2 p-4 rounded-2xl bg-gray-50 hover:bg-primary-50 active:scale-95 transition-all"
              >
                <span className="text-3xl">{emoji}</span>
                <span className="text-xs font-medium text-gray-700">{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* FAB button — positioned relative to the app container */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "fixed bottom-20 right-4 w-14 h-14 rounded-full shadow-lg z-50 flex items-center justify-center transition-all",
          "bg-primary-600 text-white hover:bg-primary-700 active:scale-95",
          open && "rotate-45"
        )}
      >
        {open ? <X size={24} /> : <Plus size={24} />}
      </button>
    </>
  );
}
