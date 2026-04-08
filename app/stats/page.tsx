"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from "recharts";
import { AppShell } from "@/components/layout/AppShell";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAppStore } from "@/lib/store";
import { feedingApi, sleepApi, growthApi } from "@/lib/api";
import { formatDuration } from "@/lib/utils";

type Tab = "7" | "30";

export default function StatsPage() {
  const { selectedBabyId } = useAppStore();
  const [tab, setTab] = useState<Tab>("7");
  const days = Number(tab);

  const feedingStats = useQuery({
    queryKey: ["feeding-stats", selectedBabyId, days],
    queryFn: () => feedingApi.stats(selectedBabyId!, days),
    enabled: !!selectedBabyId,
  });

  const sleepStats = useQuery({
    queryKey: ["sleep-stats", selectedBabyId, days],
    queryFn: () => sleepApi.stats(selectedBabyId!, days),
    enabled: !!selectedBabyId,
  });

  const growthData = useQuery({
    queryKey: ["growth-chart", selectedBabyId],
    queryFn: () => growthApi.chart(selectedBabyId!),
    enabled: !!selectedBabyId,
  });

  const isLoading = feedingStats.isLoading || sleepStats.isLoading;

  // Prepare feeding chart data
  const feedingChartData = feedingStats.data
    ? Object.entries(feedingStats.data.daily as Record<string, { count: number; total_duration: number }>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, d]) => ({
          date: date.slice(5),
          tomas: d.count,
          duración: Math.round(d.total_duration / d.count || 0),
        }))
    : [];

  // Prepare sleep chart data
  const sleepChartData = sleepStats.data
    ? Object.entries(sleepStats.data.daily as Record<string, { nap_minutes: number; night_minutes: number }>)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, d]) => ({
          date: date.slice(5),
          Siesta: Math.round(d.nap_minutes),
          Noche: Math.round(d.night_minutes),
        }))
    : [];

  // Prepare growth chart data
  const growthChartData = (growthData.data || []).map((g) => ({
    date: g.date,
    "Peso (g)": g.weight_grams,
    "Talla (cm)": g.height_cm,
  }));

  return (
    <AppShell>
      <div className="px-4 pt-6 space-y-5">
        <h1 className="text-lg font-bold text-gray-900">Estadísticas</h1>

        {/* Tab selector */}
        <div className="flex bg-gray-100 rounded-xl p-1">
          {([["7", "Semana"], ["30", "Mes"]] as [Tab, string][]).map(([v, label]) => (
            <button
              key={v}
              onClick={() => setTab(v)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${
                tab === v ? "bg-white text-primary-600 shadow-sm" : "text-gray-500"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => <Skeleton key={i} className="h-48" />)}
          </div>
        ) : (
          <>
            {/* Summary cards */}
            {feedingStats.data && sleepStats.data && (
              <div className="grid grid-cols-2 gap-2">
                <SummaryCard
                  label="Tomas / día"
                  value={String(feedingStats.data.avg_per_day)}
                  emoji="🍼"
                  color="bg-purple-50"
                />
                <SummaryCard
                  label="Sueño / día"
                  value={formatDuration(sleepStats.data.avg_per_day_minutes)}
                  emoji="😴"
                  color="bg-teal-50"
                />
                <SummaryCard
                  label="Pecho vs Biberón"
                  value={`${feedingStats.data.breast_count}/${feedingStats.data.bottle_count}`}
                  emoji="🤱"
                  color="bg-pink-50"
                />
                <SummaryCard
                  label="Siesta más larga"
                  value={formatDuration(sleepStats.data.longest_stretch_minutes)}
                  emoji="⭐"
                  color="bg-amber-50"
                />
              </div>
            )}

            {/* Feeding chart */}
            {feedingChartData.length > 0 && (
              <ChartCard title="🍼 Tomas por día">
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={feedingChartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f0effe" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="tomas" fill="#534AB7" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            )}

            {/* Sleep chart */}
            {sleepChartData.length > 0 && (
              <ChartCard title="😴 Sueño por día (min)">
                <ResponsiveContainer width="100%" height={180}>
                  <BarChart data={sleepChartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e6faf5" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Legend iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                    <Bar dataKey="Siesta" fill="#1D9E75" stackId="a" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="Noche" fill="#0d6b50" stackId="a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            )}

            {/* Growth chart */}
            {growthChartData.length > 1 && (
              <ChartCard title="📏 Crecimiento">
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={growthChartData} margin={{ top: 5, right: 5, bottom: 5, left: -10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#fef3e2" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis yAxisId="weight" orientation="left" tick={{ fontSize: 10 }} />
                    <YAxis yAxisId="height" orientation="right" tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Legend iconSize={10} wrapperStyle={{ fontSize: 10 }} />
                    <Line
                      yAxisId="weight"
                      type="monotone"
                      dataKey="Peso (g)"
                      stroke="#BA7517"
                      strokeWidth={2}
                      dot={{ fill: "#BA7517", r: 4 }}
                    />
                    <Line
                      yAxisId="height"
                      type="monotone"
                      dataKey="Talla (cm)"
                      stroke="#378ADD"
                      strokeWidth={2}
                      dot={{ fill: "#378ADD", r: 4 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>
            )}

            {growthChartData.length === 0 && (
              <div className="card p-8 text-center text-gray-400">
                <div className="text-4xl mb-2">📏</div>
                <p className="text-sm">Sin datos de crecimiento aún</p>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}

function SummaryCard({ label, value, emoji, color }: {
  label: string;
  value: string;
  emoji: string;
  color: string;
}) {
  return (
    <div className={`card p-3 ${color}`}>
      <span className="text-xl">{emoji}</span>
      <p className="text-base font-bold text-gray-900 mt-1">{value}</p>
      <p className="text-xs text-gray-500">{label}</p>
    </div>
  );
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="card p-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">{title}</h3>
      {children}
    </div>
  );
}
