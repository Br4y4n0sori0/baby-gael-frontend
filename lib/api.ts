import axios from "axios";

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000",
  headers: { "Content-Type": "application/json" },
});

export type FeedingType = "breast_left" | "breast_right" | "bottle" | "formula";
export type SleepType = "nap" | "night";
export type SleepLocation = "crib" | "stroller" | "arms" | "carrier" | "other";
export type DiaperType = "wet" | "dirty" | "both" | "dry";
export type MedicationUnit = "ml" | "mg" | "drops";
export type MilestoneCategory = "motor" | "social" | "cognitive" | "language" | "other";
export type SessionType = "feeding" | "sleep" | "tummy_time";

export interface Baby {
  id: number;
  name: string;
  birth_date: string;
  birth_weight_grams?: number;
  birth_height_cm?: number;
  photo_url?: string;
  created_at: string;
}

export interface FeedingLog {
  id: number;
  baby_id: number;
  type: FeedingType;
  start_time: string;
  end_time?: string;
  duration_minutes?: number;
  amount_ml?: number;
  notes?: string;
  created_at: string;
}

export interface SleepLog {
  id: number;
  baby_id: number;
  start_time: string;
  end_time?: string;
  duration_minutes?: number;
  sleep_type: SleepType;
  location: SleepLocation;
  notes?: string;
  created_at: string;
}

export interface DiaperLog {
  id: number;
  baby_id: number;
  time: string;
  type: DiaperType;
  color?: string;
  consistency?: string;
  notes?: string;
  created_at: string;
}

export interface TummyTimeLog {
  id: number;
  baby_id: number;
  start_time: string;
  end_time?: string;
  duration_minutes?: number;
  notes?: string;
  created_at: string;
}

export interface GrowthLog {
  id: number;
  baby_id: number;
  date: string;
  weight_grams?: number;
  height_cm?: number;
  head_circumference_cm?: number;
  notes?: string;
  created_at: string;
}

export interface MedicationLog {
  id: number;
  baby_id: number;
  time: string;
  medication_name: string;
  dose: number;
  unit: MedicationUnit;
  notes?: string;
  created_at: string;
}

export interface MilestoneLog {
  id: number;
  baby_id: number;
  date: string;
  title: string;
  description?: string;
  category: MilestoneCategory;
  created_at: string;
}

export interface ActiveSession {
  id: number;
  baby_id: number;
  session_type: SessionType;
  start_time: string;
  metadata_json?: string;
  created_at: string;
}

export interface DashboardData {
  baby_id: number;
  baby_name: string;
  last_feeding?: {
    id: number;
    type: FeedingType;
    start_time: string;
    duration_minutes?: number;
  };
  last_sleep?: {
    id: number;
    sleep_type: SleepType;
    start_time: string;
    duration_minutes?: number;
  };
  last_diaper?: {
    id: number;
    type: DiaperType;
    time: string;
  };
  today_feedings_count: number;
  today_sleep_minutes: number;
  today_tummy_minutes: number;
  avg_feeding_interval_minutes?: number;
  next_feeding_estimated_at?: string;
}

export interface TimelineEvent {
  id: number;
  log_type: string;
  time: string;
  title: string;
  emoji: string;
  duration_minutes?: number;
  amount_ml?: number;
  notes?: string;
  raw: Record<string, unknown>;
}

// ─── API helpers ────────────────────────────────────────────────────────────

export const babiesApi = {
  list: () => api.get<Baby[]>("/api/babies/").then((r) => r.data),
  create: (data: Partial<Baby>) => api.post<Baby>("/api/babies/", data).then((r) => r.data),
  get: (id: number) => api.get<Baby>(`/api/babies/${id}`).then((r) => r.data),
  update: (id: number, data: Partial<Baby>) =>
    api.patch<Baby>(`/api/babies/${id}`, data).then((r) => r.data),
};

export const dashboardApi = {
  get: (babyId: number) =>
    api.get<DashboardData>(`/api/babies/${babyId}/dashboard`).then((r) => r.data),
  timeline: (babyId: number, date?: string) =>
    api
      .get<{ date: string; events: TimelineEvent[] }>(
        `/api/babies/${babyId}/timeline${date ? `?date=${date}` : ""}`
      )
      .then((r) => r.data),
};

export const feedingApi = {
  list: (babyId: number) =>
    api.get<FeedingLog[]>(`/api/babies/${babyId}/feeding/`).then((r) => r.data),
  create: (babyId: number, data: Partial<FeedingLog>) =>
    api.post<FeedingLog>(`/api/babies/${babyId}/feeding/`, data).then((r) => r.data),
  update: (babyId: number, id: number, data: Partial<FeedingLog>) =>
    api.patch<FeedingLog>(`/api/babies/${babyId}/feeding/${id}`, data).then((r) => r.data),
  delete: (babyId: number, id: number) =>
    api.delete(`/api/babies/${babyId}/feeding/${id}`),
  start: (babyId: number, type: FeedingType) =>
    api
      .post<ActiveSession>(`/api/babies/${babyId}/feeding/start?feeding_type=${type}`)
      .then((r) => r.data),
  stop: (babyId: number, sessionId: number, amount_ml?: number, notes?: string) =>
    api
      .post<FeedingLog>(
        `/api/babies/${babyId}/feeding/${sessionId}/stop`,
        null,
        { params: { amount_ml, notes } }
      )
      .then((r) => r.data),
  stats: (babyId: number, days = 7) =>
    api.get(`/api/babies/${babyId}/feeding/stats?days=${days}`).then((r) => r.data),
};

export const sleepApi = {
  list: (babyId: number) =>
    api.get<SleepLog[]>(`/api/babies/${babyId}/sleep/`).then((r) => r.data),
  create: (babyId: number, data: Partial<SleepLog>) =>
    api.post<SleepLog>(`/api/babies/${babyId}/sleep/`, data).then((r) => r.data),
  update: (babyId: number, id: number, data: Partial<SleepLog>) =>
    api.patch<SleepLog>(`/api/babies/${babyId}/sleep/${id}`, data).then((r) => r.data),
  delete: (babyId: number, id: number) =>
    api.delete(`/api/babies/${babyId}/sleep/${id}`),
  start: (babyId: number, sleep_type: SleepType, location: SleepLocation) =>
    api
      .post<ActiveSession>(
        `/api/babies/${babyId}/sleep/start?sleep_type=${sleep_type}&location=${location}`
      )
      .then((r) => r.data),
  stop: (babyId: number, sessionId: number, notes?: string) =>
    api
      .post<SleepLog>(`/api/babies/${babyId}/sleep/${sessionId}/stop`, null, {
        params: { notes },
      })
      .then((r) => r.data),
  stats: (babyId: number, days = 7) =>
    api.get(`/api/babies/${babyId}/sleep/stats?days=${days}`).then((r) => r.data),
};

export const diaperApi = {
  list: (babyId: number) =>
    api.get<DiaperLog[]>(`/api/babies/${babyId}/diaper/`).then((r) => r.data),
  create: (babyId: number, data: Partial<DiaperLog>) =>
    api.post<DiaperLog>(`/api/babies/${babyId}/diaper/`, data).then((r) => r.data),
  update: (babyId: number, id: number, data: Partial<DiaperLog>) =>
    api.patch<DiaperLog>(`/api/babies/${babyId}/diaper/${id}`, data).then((r) => r.data),
  delete: (babyId: number, id: number) =>
    api.delete(`/api/babies/${babyId}/diaper/${id}`),
};

export const tummyApi = {
  list: (babyId: number) =>
    api.get<TummyTimeLog[]>(`/api/babies/${babyId}/tummytime/`).then((r) => r.data),
  create: (babyId: number, data: Partial<TummyTimeLog>) =>
    api.post<TummyTimeLog>(`/api/babies/${babyId}/tummytime/`, data).then((r) => r.data),
  update: (babyId: number, id: number, data: Partial<TummyTimeLog>) =>
    api.patch<TummyTimeLog>(`/api/babies/${babyId}/tummytime/${id}`, data).then((r) => r.data),
  delete: (babyId: number, id: number) =>
    api.delete(`/api/babies/${babyId}/tummytime/${id}`),
  start: (babyId: number) =>
    api.post<ActiveSession>(`/api/babies/${babyId}/tummytime/start`).then((r) => r.data),
  stop: (babyId: number, sessionId: number, notes?: string) =>
    api
      .post<TummyTimeLog>(`/api/babies/${babyId}/tummytime/${sessionId}/stop`, null, {
        params: { notes },
      })
      .then((r) => r.data),
};

export const growthApi = {
  list: (babyId: number) =>
    api.get<GrowthLog[]>(`/api/babies/${babyId}/growth/`).then((r) => r.data),
  create: (babyId: number, data: Partial<GrowthLog>) =>
    api.post<GrowthLog>(`/api/babies/${babyId}/growth/`, data).then((r) => r.data),
  update: (babyId: number, id: number, data: Partial<GrowthLog>) =>
    api.patch<GrowthLog>(`/api/babies/${babyId}/growth/${id}`, data).then((r) => r.data),
  delete: (babyId: number, id: number) =>
    api.delete(`/api/babies/${babyId}/growth/${id}`),
  chart: (babyId: number) =>
    api.get<GrowthLog[]>(`/api/babies/${babyId}/growth/chart`).then((r) => r.data),
};

export const medicationApi = {
  list: (babyId: number) =>
    api.get<MedicationLog[]>(`/api/babies/${babyId}/medication/`).then((r) => r.data),
  create: (babyId: number, data: Partial<MedicationLog>) =>
    api.post<MedicationLog>(`/api/babies/${babyId}/medication/`, data).then((r) => r.data),
  update: (babyId: number, id: number, data: Partial<MedicationLog>) =>
    api.patch<MedicationLog>(`/api/babies/${babyId}/medication/${id}`, data).then((r) => r.data),
  delete: (babyId: number, id: number) =>
    api.delete(`/api/babies/${babyId}/medication/${id}`),
};

export const milestoneApi = {
  list: (babyId: number) =>
    api.get<MilestoneLog[]>(`/api/babies/${babyId}/milestone/`).then((r) => r.data),
  create: (babyId: number, data: Partial<MilestoneLog>) =>
    api.post<MilestoneLog>(`/api/babies/${babyId}/milestone/`, data).then((r) => r.data),
  update: (babyId: number, id: number, data: Partial<MilestoneLog>) =>
    api.patch<MilestoneLog>(`/api/babies/${babyId}/milestone/${id}`, data).then((r) => r.data),
  delete: (babyId: number, id: number) =>
    api.delete(`/api/babies/${babyId}/milestone/${id}`),
};
