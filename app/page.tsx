"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";
import { babiesApi } from "@/lib/api";

export default function RootPage() {
  const router = useRouter();
  const { selectedBabyId, setSelectedBabyId } = useAppStore();

  useEffect(() => {
    async function redirect() {
      if (selectedBabyId) {
        router.replace("/dashboard");
        return;
      }
      try {
        const babies = await babiesApi.list();
        if (babies.length > 0) {
          setSelectedBabyId(babies[0].id);
          router.replace("/dashboard");
        } else {
          router.replace("/onboarding");
        }
      } catch {
        router.replace("/onboarding");
      }
    }
    redirect();
  }, [selectedBabyId, router, setSelectedBabyId]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="text-5xl mb-4">👶</div>
        <p className="text-primary-600 font-medium">Cargando...</p>
      </div>
    </div>
  );
}
