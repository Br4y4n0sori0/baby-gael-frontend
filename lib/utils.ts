import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatDistanceToNow, differenceInWeeks, differenceInDays, parseISO, format } from "date-fns";
import { es } from "date-fns/locale";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function timeAgo(dateStr: string): string {
  try {
    const date = parseISO(dateStr);
    return formatDistanceToNow(date, { addSuffix: true, locale: es });
  } catch {
    return dateStr;
  }
}

export function babyAge(birthDateStr: string): string {
  const birth = parseISO(birthDateStr);
  const now = new Date();
  const weeks = differenceInWeeks(now, birth);
  const days = differenceInDays(now, birth) - weeks * 7;
  if (weeks === 0) return `${differenceInDays(now, birth)} días`;
  if (days === 0) return `${weeks} sem`;
  return `${weeks} sem ${days} días`;
}

export function formatDuration(minutes?: number): string {
  if (!minutes) return "-";
  const h = Math.floor(minutes / 60);
  const m = Math.round(minutes % 60);
  if (h === 0) return `${m}min`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}min`;
}

export function formatTime(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "HH:mm", { locale: es });
  } catch {
    return dateStr;
  }
}

export function formatDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), "d MMM", { locale: es });
  } catch {
    return dateStr;
  }
}

export function pad(n: number) {
  return String(n).padStart(2, "0");
}

export function formatStopwatch(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${pad(h)}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
}

export const EVENT_COLORS: Record<string, string> = {
  feeding: "#534AB7",
  sleep: "#1D9E75",
  diaper: "#D85A30",
  tummy_time: "#639922",
  medication: "#378ADD",
  growth: "#BA7517",
  milestone: "#BA7517",
};

export const FEEDING_LABELS: Record<string, string> = {
  breast_left: "Pecho izquierdo",
  breast_right: "Pecho derecho",
  bottle: "Biberón",
  formula: "Fórmula",
};

export const SLEEP_LOCATION_LABELS: Record<string, string> = {
  crib: "Cuna",
  stroller: "Cochecito",
  arms: "Brazos",
  carrier: "Cargador",
  other: "Otro",
};

export const DIAPER_LABELS: Record<string, string> = {
  wet: "Mojado",
  dirty: "Caca",
  both: "Mixto",
  dry: "Seco",
};
