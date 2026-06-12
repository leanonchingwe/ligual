import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type ProgressState = {
  xp: number;
  streak: number;
  dailyGoal: number;
  completedLessons: string[];
  completeLesson: (lessonId: string, xpReward: number) => void;
  addXp: (amount: number) => void;
};

export const useProgressStore = create<ProgressState>()(
  persist(
    (set) => ({
      xp: 15,
      streak: 12,
      dailyGoal: 20,
      completedLessons: ["es-lesson-1"],
      completeLesson: (lessonId, xpReward) =>
        set((state) => ({
          completedLessons: [...state.completedLessons, lessonId],
          xp: state.xp + xpReward,
        })),
      addXp: (amount) => set((state) => ({ xp: state.xp + amount })),
    }),
    {
      name: "progress-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);