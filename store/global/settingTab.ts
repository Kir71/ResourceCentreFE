import { create } from 'zustand';

type SettingsTabStore = {
  activeTab: string;
  setActiveTab: (tab: string) => void;
};

export const useSettingsTab = create<SettingsTabStore>((set) => ({
  activeTab: 'profile',
  setActiveTab: (tab) => set({ activeTab: tab }),
}));
