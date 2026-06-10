import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

type LanguageState = {
  selectedLanguageCode: string | null;
  setSelectedLanguageCode: (code: string | null) => void;
  clearSelection: () => void;
};

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      selectedLanguageCode: null,
      setSelectedLanguageCode: (code) => set({ selectedLanguageCode: code }),
      clearSelection: () => set({ selectedLanguageCode: null }),
    }),
    {
      name: "language-storage",
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
