"use client";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@/lib/store";
import { dashboardApi } from "@/lib/api";
import { AppShell } from "@/components/layout/AppShell";
import { ActiveTimerCard } from "@/components/ui/ActiveTimerCard";
import { Skeleton } from "@/components/ui/Skeleton";
import { babyAge, timeAgo, formatDuration, FEEDING_LABELS, DIAPER_LABELS, EVENT_COLORS } from "@/lib/utils";
import { parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { format } from "date-fns";

export default function DashboardPage() {
  const { selectedBabyId, activeTimers } = useAppStore();

  const { data: dash, isLoading } = useQuery({
    queryKey: ["dashboard", selectedBabyId],
    queryFn: () => dashboardApi.get(selectedBabyId!),
    enabled: !!selectedBabyId,
    refetchInterval: 30_000,
  });

  if (isLoading) return <DashboardSkeleton />;

  if (!dash) {
    return (
      <AppShell>
        <div className="p-6 text-center mt-20">
          <div className="text-5xl mb-4">👶</div>
          <p className="text-gray-500">No hay bebé seleccionado</p>
        </div>
      </AppShell>
    );
  }

  const progress = (() => {
    if (!dash.avg_feeding_interval_minutes || !dash.last_feeding) return null;
    const lastAt = parseISO(dash.last_feeding.start_time).getTime();
    const elapsed = (Date.now() - lastAt) / 60000;
    return Math.min((elapsed / dash.avg_feeding_interval_minutes) * 100, 100);
  })();

  const recentActivities = [
    dash.last_feeding && {
      emoji: "🍼",
      title: FEEDING_LABELS[dash.last_feeding.type] || "Toma",
      time: dash.last_feeding.start_time,
      color: EVENT_COLORS.feeding,
      detail: formatDuration(dash.last_feeding.duration_minutes),
    },
    dash.last_sleep && {
      emoji: "😴",
      title: dash.last_sleep.sleep_type === "nap" ? "Siesta" : "Sueño nocturno",
      time: dash.last_sleep.start_time,
      color: EVENT_COLORS.sleep,
      detail: formatDuration(dash.last_sleep.duration_minutes),
    },
    dash.last_diaper && {
      emoji: "💩",
      title: DIAPER_LABELS[dash.last_diaper.type] || "Pañal",
      time: dash.last_diaper.time,
      color: EVENT_COLORS.diaper,
      detail: null,
    },
  ].filter(Boolean) as { emoji: string; title: string; time: string; color: string; detail: string | null }[];

  return (
    <AppShell>
      <div className="px-4 pt-6 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">{dash.baby_name} 👶</h1>
            <p className="text-sm text-gray-500">
              {selectedBabyId && (
                <BabyAgeFromDash babyId={selectedBabyId} />
              )}
            </p>
          </div>
          <div className="text-2xl">🌟</div>
        </div>

        {/* Active timers */}
        {activeTimers.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
              En progreso
            </p>
            {activeTimers.map((t) => (
              <ActiveTimerCard key={t.sessionId} timer={t} />
            ))}
          </div>
        )}

        {/* Stats cards */}
        <div className="grid grid-cols-3 gap-2">
          <StatCard
            emoji="🍼"
            label="Tomas hoy"
            value={String(dash.today_feedings_count)}
            color="bg-purple-50"
          />
          <StatCard
            emoji="😴"
            label="Sueño hoy"
            value={formatDuration(dash.today_sleep_minutes)}
            color="bg-teal-50"
          />
          <StatCard
            emoji="🐣"
            label="Tummy hoy"
            value={formatDuration(dash.today_tummy_minutes)}
            color="bg-green-50"
          />
        </div>

        {/* Next feeding estimate */}
        {dash.next_feeding_estimated_at && (
          <div className="card p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">
                🍼 Próxima toma estimada
              </span>
              <span className="text-xs text-primary-600 font-medium">
                {timeAgo(dash.next_feeding_estimated_at)}
              </span>
            </div>
            {progress !== null && (
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="bg-primary-500 h-2 rounded-full transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>
            )}
            {dash.avg_feeding_interval_minutes && (
              <p className="text-xs text-gray-400 mt-1">
                Intervalo promedio: {formatDuration(dash.avg_feeding_interval_minutes)}
              </p>
            )}
          </div>
        )}

        {/* Recent activities */}
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Actividad reciente
          </p>
          <div className="space-y-2">
            {recentActivities.length === 0 && (
              <div className="card p-8 text-center text-gray-400">
                <div className="text-4xl mb-2">📝</div>
                <p className="text-sm">Sin registros aún</p>
              </div>
            )}
            {recentActivities.map((act, i) => (
              <div
                key={i}
                className="card p-3 flex items-center gap-3"
                style={{ borderLeft: `4px solid ${act.color}` }}
              >
                <span className="text-xl">{act.emoji}</span>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">{act.title}</p>
                  <p className="text-xs text-gray-400">{timeAgo(act.time)}</p>
                </div>
                {act.detail && (
                  <span className="text-xs font-medium text-gray-500">{act.detail}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function StatCard({ emoji, label, value, color }: {
  emoji: string;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <div className={`card p-3 ${color}`}>
      <div className="text-xl mb-1">{emoji}</div>
      <p className="text-lg font-bold text-gray-900 leading-tight">{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  );
}

function BabyAgeFromDash({ babyId }: { babyId: number }) {
  const { data } = useQuery({
    queryKey: ["baby", babyId],
    queryFn: () => import("@/lib/api").then(({ babiesApi }) => babiesApi.get(babyId)),
  });
  if (!data) return null;
  return <>{babyAge(data.birth_date)}</>;
}

function DashboardSkeleton() {
  return (
    <AppShell>
      <div className="px-4 pt-6 space-y-4">
        <Skeleton className="h-10 w-40" />
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-20" />)}
        </div>
        <Skeleton className="h-16" />
        <div className="space-y-2">
          {[1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}
        </div>
      </div>
    </AppShell>
  );
}
