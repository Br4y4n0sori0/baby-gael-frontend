"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { format, addDays, subDays, parseISO, startOfDay } from "date-fns";
import { es } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Trash2, Edit2 } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Skeleton } from "@/components/ui/Skeleton";
import { useAppStore } from "@/lib/store";
import { dashboardApi, feedingApi, sleepApi, diaperApi, tummyApi, medicationApi } from "@/lib/api";
import { TimelineEvent } from "@/lib/api";
import { timeAgo, formatTime, formatDuration, EVENT_COLORS } from "@/lib/utils";

export default function HistoryPage() {
  const { selectedBabyId } = useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const qc = useQueryClient();

  const dateStr = format(currentDate, "yyyy-MM-dd");

  const { data, isLoading } = useQuery({
    queryKey: ["timeline", selectedBabyId, dateStr],
    queryFn: () => dashboardApi.timeline(selectedBabyId!, dateStr),
    enabled: !!selectedBabyId,
  });

  const deleteMutation = useMutation({
    mutationFn: async ({ logType, id }: { logType: string; id: number }) => {
      if (!selectedBabyId) return;
      if (logType === "feeding") await feedingApi.delete(selectedBabyId, id);
      else if (logType === "sleep") await sleepApi.delete(selectedBabyId, id);
      else if (logType === "diaper") await diaperApi.delete(selectedBabyId, id);
      else if (logType === "tummy_time") await tummyApi.delete(selectedBabyId, id);
      else if (logType === "medication") await medicationApi.delete(selectedBabyId, id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["timeline"] });
      qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });

  // Generate 7-day strip centered on today
  const today = new Date();
  const days = Array.from({ length: 7 }, (_, i) => addDays(startOfDay(today), i - 3));

  return (
    <AppShell>
      <div className="pt-4">
        {/* Header */}
        <div className="px-4 flex items-center justify-between mb-3">
          <h1 className="text-lg font-bold text-gray-900">Historial</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentDate((d) => subDays(d, 1))}
              className="p-1.5 rounded-lg hover:bg-gray-100"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="text-sm font-medium text-gray-700">
              {format(currentDate, "d MMM", { locale: es })}
            </span>
            <button
              onClick={() => setCurrentDate((d) => addDays(d, 1))}
              className="p-1.5 rounded-lg hover:bg-gray-100"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        {/* Date strip */}
        <div className="flex gap-2 px-4 overflow-x-auto scrollbar-hide mb-4">
          {days.map((day) => {
            const isToday = format(day, "yyyy-MM-dd") === format(today, "yyyy-MM-dd");
            const isSelected = format(day, "yyyy-MM-dd") === dateStr;
            return (
              <button
                key={day.toISOString()}
                onClick={() => setCurrentDate(day)}
                className={`flex-shrink-0 flex flex-col items-center px-3 py-2 rounded-xl text-xs transition-colors
                  ${isSelected
                    ? "bg-primary-600 text-white"
                    : isToday
                    ? "bg-primary-100 text-primary-600"
                    : "bg-gray-50 text-gray-600"
                  }`}
              >
                <span>{format(day, "EEE", { locale: es })}</span>
                <span className="font-bold text-sm">{format(day, "d")}</span>
              </button>
            );
          })}
        </div>

        {/* Events list */}
        <div className="px-4 space-y-2">
          {isLoading && Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)}

          {!isLoading && data?.events.length === 0 && (
            <div className="text-center py-16">
              <div className="text-5xl mb-3">📅</div>
              <p className="text-gray-500 text-sm">Sin registros para este día</p>
            </div>
          )}

          {data?.events.map((event) => {
            const eventKey = `${event.log_type}-${event.id}`;
            const isExpanded = expandedId === eventKey;

            return (
              <div key={eventKey} className="card overflow-hidden">
                <button
                  className="w-full flex items-center gap-3 p-3 text-left"
                  style={{ borderLeft: `4px solid ${EVENT_COLORS[event.log_type] || "#ccc"}` }}
                  onClick={() => setExpandedId(isExpanded ? null : eventKey)}
                >
                  <span className="text-xl">{event.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800 truncate">{event.title}</p>
                    <p className="text-xs text-gray-400">{formatTime(event.time)}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    {event.duration_minutes && (
                      <span className="text-xs font-medium text-gray-600">
                        {formatDuration(event.duration_minutes)}
                      </span>
                    )}
                    {event.amount_ml && (
                      <span className="text-xs font-medium text-gray-600">
                        {event.amount_ml}ml
                      </span>
                    )}
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-3 pt-1 border-t border-gray-50">
                    {event.notes && (
                      <p className="text-xs text-gray-500 mb-2">📝 {event.notes}</p>
                    )}
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={() => deleteMutation.mutate({ logType: event.log_type, id: event.id })}
                        className="flex items-center gap-1 text-xs text-red-500 hover:text-red-700 py-1 px-2 rounded-lg hover:bg-red-50"
                      >
                        <Trash2 size={12} /> Eliminar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
