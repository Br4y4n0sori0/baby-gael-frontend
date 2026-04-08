import { create } from "zustand";
import { persist } from "zustand/middleware";
import { SessionType, FeedingType, SleepType, SleepLocation } from "./api";

export interface ActiveTimer {
  sessionId: number;
  type: SessionType;
  startTime: string; // ISO string
  feedingType?: FeedingType;
  sleepType?: SleepType;
  sleepLocation?: SleepLocation;
}

interface AppStore {
  selectedBabyId: number | null;
  setSelectedBabyId: (id: number) => void;
  activeTimers: ActiveTimer[];
  addTimer: (timer: ActiveTimer) => void;
  removeTimer: (sessionId: number) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      selectedBabyId: null,
      setSelectedBabyId: (id) => set({ selectedBabyId: id }),
      activeTimers: [],
      addTimer: (timer) =>
        set((state) => ({
          activeTimers: [...state.activeTimers.filter((t) => t.sessionId !== timer.sessionId), timer],
        })),
      removeTimer: (sessionId) =>
        set((state) => ({
          activeTimers: state.activeTimers.filter((t) => t.sessionId !== sessionId),
        })),
    }),
    {
      name: "baby-tracker-storage",
    }
  )
);
