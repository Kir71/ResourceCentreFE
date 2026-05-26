import { create } from 'zustand';

export interface AppModule {
  module_id: number;
  module_name: string;
  is_active: boolean;
}

interface ModulesState {
  modules: AppModule[];
  fetchModules: () => Promise<void>;
}

export const useModulesStore = create<ModulesState>()((set) => ({
  modules: [],

  fetchModules: async () => {
    // TODO: wire up BE endpoint
    set({ modules: [] });
  },
}));