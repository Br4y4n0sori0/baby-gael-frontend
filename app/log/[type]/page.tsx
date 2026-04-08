"use client";
import { useParams } from "next/navigation";
import { FeedingForm } from "@/components/forms/FeedingForm";
import { SleepForm } from "@/components/forms/SleepForm";
import { DiaperForm } from "@/components/forms/DiaperForm";
import { TummyTimeForm } from "@/components/forms/TummyTimeForm";
import { GrowthForm } from "@/components/forms/GrowthForm";
import { MedicationForm } from "@/components/forms/MedicationForm";
import { AppShell } from "@/components/layout/AppShell";

const FORM_MAP: Record<string, React.ComponentType> = {
  feeding: FeedingForm,
  sleep: SleepForm,
  diaper: DiaperForm,
  tummytime: TummyTimeForm,
  growth: GrowthForm,
  medication: MedicationForm,
};

export default function LogPage() {
  const { type } = useParams<{ type: string }>();
  const Form = FORM_MAP[type];

  if (!Form) {
    return (
      <AppShell>
        <div className="px-4 pt-10 text-center text-gray-500">
          <p>Tipo de registro no encontrado: {type}</p>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <Form />
    </AppShell>
  );
}
