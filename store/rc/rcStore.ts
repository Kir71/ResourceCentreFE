import { create } from 'zustand';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

// Types
export interface BuildingCostRow {
  id: number;
  source: string;
  year: number;
  state_id: number;
  state_name: string;
  district_id: number;
  district_name: string;
  building_type_id: number;
  building_type: string;
  category: string;
  floor_area_sqm: number;
  floor_area_sqft: number;
  building_cost_rm: number;
  analysis_rm_per_sqm: number;
  analysis_rm_per_sqft: number;
  me_cost_rm: number | null;
  me_percentage: number | null;
  roof_type_id: number | null;
  roof_type: string | null;
  ceiling_type_id: number | null;
  ceiling_type: string | null;
  wall_type_id: number | null;
  wall_type: string | null;
  flooring_type_id: number | null;
  flooring_type: string | null;
  includes_professional_fee: boolean;
  includes_project_mgmt_fee: boolean;
  includes_piling_works: boolean;
  includes_contractor_profit: boolean;
  remarks: string | null;
  created_at: string;
  updated_at: string;
}

export interface EarthworksCostRow {
  id: number;
  source: string;
  year: number;
  state_id: number;
  state_name: string;
  district_id: number;
  district_name: string;
  earthworks_cost_rm: number;
  land_area_ha: number;
  land_area_sqft: number;
  num_units: number;
  analysis_rm_per_ha: number;
  analysis_rm_per_sqft: number;
  analysis_rm_per_unit: number;
  development_type_id: number | null;
  development_type: string | null;
  soil_type_id: number | null;
  soil_type: string | null;
  terrain_type_id: number | null;
  terrain_type: string | null;
  remarks: string | null;
  created_at: string;
  updated_at: string;
}

export interface InfrastructureCostRow {
  id: number;
  source: string;
  year: number;
  state_id: number;
  state_name: string;
  district_id: number;
  district_name: string;
  total_cost_rm: number;
  land_area_ha: number;
  land_area_sqft: number;
  num_units: number;
  analysis_rm_per_ha: number;
  analysis_rm_per_sqft: number;
  analysis_rm_per_unit: number;
  electricity_cost_rm: number | null;
  water_cost_rm: number | null;
  telecom_cost_rm: number | null;
  jps_cost_rm: number | null;
  roads_cost_rm: number | null;
  iwk_cost_rm: number | null;
  span_cost_rm: number | null;
  isf_cost_rm: number | null;
  premium_conversion_rm: number | null;
  others_cost_rm: number | null;
  cost_less_contribution_rm: number | null;
  analysis_less_contrib_rm_sqft: number | null;
  development_type_id: number | null;
  development_type: string | null;
  soil_type_id: number | null;
  soil_type: string | null;
  terrain_type_id: number | null;
  terrain_type: string | null;
  remarks: string | null;
  created_at: string;
  updated_at: string;
}

export interface State {
  id: number;
  code: string;
  name: string;
}

export interface District {
  id: number;
  name: string;
  state_id: number;
  state_name?: string;
}

export interface BuildingType {
  id: number;
  code: string;
  name_ms: string;
  name_en: string;
  category: string;
}

export interface DevelopmentType {
  id: number;
  code: string;
  name_ms: string;
  name_en: string;
}

export interface SoilType {
  id: number;
  name: string;
  description: string | null;
}

export interface TerrainType {
  id: number;
  name: string;
  description: string | null;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface RcStore {
  // Building Cost
  buildingCosts: BuildingCostRow[];
  buildingCostPagination: Pagination | null;
  buildingCostLoading: boolean;
  buildingCostError: string | null;

  // Earthworks Cost
  earthworksCosts: EarthworksCostRow[];
  earthworksCostPagination: Pagination | null;
  earthworksCostLoading: boolean;
  earthworksCostError: string | null;

  // Infrastructure Cost
  infrastructureCosts: InfrastructureCostRow[];
  infrastructureCostPagination: Pagination | null;
  infrastructureCostLoading: boolean;
  infrastructureCostError: string | null;

  // Lookups
  states: State[];
  districts: District[];
  buildingTypes: BuildingType[];
  developmentTypes: DevelopmentType[];
  soilTypes: SoilType[];
  terrainTypes: TerrainType[];
  lookupsLoading: boolean;

  // Actions
  fetchBuildingCosts: (page?: number, limit?: number) => Promise<void>;
  searchBuildingCosts: (filters: Record<string, any>) => Promise<void>;
  fetchEarthworksCosts: (page?: number, limit?: number) => Promise<void>;
  searchEarthworksCosts: (filters: Record<string, any>) => Promise<void>;
  fetchInfrastructureCosts: (page?: number, limit?: number) => Promise<void>;
  searchInfrastructureCosts: (filters: Record<string, any>) => Promise<void>;
  fetchLookups: () => Promise<void>;
  fetchDistrictsByState: (stateId: number) => Promise<District[]>;
}

export const useRcStore = create<RcStore>((set, get) => ({
  // Initial State
  buildingCosts: [],
  buildingCostPagination: null,
  buildingCostLoading: false,
  buildingCostError: null,

  earthworksCosts: [],
  earthworksCostPagination: null,
  earthworksCostLoading: false,
  earthworksCostError: null,

  infrastructureCosts: [],
  infrastructureCostPagination: null,
  infrastructureCostLoading: false,
  infrastructureCostError: null,

  states: [],
  districts: [],
  buildingTypes: [],
  developmentTypes: [],
  soilTypes: [],
  terrainTypes: [],
  lookupsLoading: false,

  // Building Cost Actions
  fetchBuildingCosts: async (page = 1, limit = 50) => {
    set({ buildingCostLoading: true, buildingCostError: null });
    try {
      const response = await fetch(
        `${API_BASE_URL}/rc/building-cost?page=${page}&limit=${limit}`
      );
      const data = await response.json();

      if (data.status === 'success') {
        set({
          buildingCosts: data.data,
          buildingCostPagination: data.pagination,
          buildingCostLoading: false,
        });
      } else {
        set({ buildingCostError: data.message, buildingCostLoading: false });
      }
    } catch (error) {
      set({
        buildingCostError: 'Failed to fetch building costs',
        buildingCostLoading: false,
      });
    }
  },

  searchBuildingCosts: async (filters) => {
    set({ buildingCostLoading: true, buildingCostError: null });
    try {
      const response = await fetch(`${API_BASE_URL}/rc/building-cost/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filters),
      });
      const data = await response.json();

      if (data.status === 'success') {
        set({
          buildingCosts: data.data,
          buildingCostPagination: data.pagination,
          buildingCostLoading: false,
        });
      } else {
        set({ buildingCostError: data.message, buildingCostLoading: false });
      }
    } catch (error) {
      set({
        buildingCostError: 'Failed to search building costs',
        buildingCostLoading: false,
      });
    }
  },

  // Earthworks Cost Actions
  fetchEarthworksCosts: async (page = 1, limit = 50) => {
    set({ earthworksCostLoading: true, earthworksCostError: null });
    try {
      const response = await fetch(
        `${API_BASE_URL}/rc/earthworks-cost?page=${page}&limit=${limit}`
      );
      const data = await response.json();

      if (data.status === 'success') {
        set({
          earthworksCosts: data.data,
          earthworksCostPagination: data.pagination,
          earthworksCostLoading: false,
        });
      } else {
        set({ earthworksCostError: data.message, earthworksCostLoading: false });
      }
    } catch (error) {
      set({
        earthworksCostError: 'Failed to fetch earthworks costs',
        earthworksCostLoading: false,
      });
    }
  },

  searchEarthworksCosts: async (filters) => {
    set({ earthworksCostLoading: true, earthworksCostError: null });
    try {
      const response = await fetch(`${API_BASE_URL}/rc/earthworks-cost/search`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filters),
      });
      const data = await response.json();

      if (data.status === 'success') {
        set({
          earthworksCosts: data.data,
          earthworksCostPagination: data.pagination,
          earthworksCostLoading: false,
        });
      } else {
        set({ earthworksCostError: data.message, earthworksCostLoading: false });
      }
    } catch (error) {
      set({
        earthworksCostError: 'Failed to search earthworks costs',
        earthworksCostLoading: false,
      });
    }
  },

  // Infrastructure Cost Actions
  fetchInfrastructureCosts: async (page = 1, limit = 50) => {
    set({ infrastructureCostLoading: true, infrastructureCostError: null });
    try {
      const response = await fetch(
        `${API_BASE_URL}/rc/infrastructure-cost?page=${page}&limit=${limit}`
      );
      const data = await response.json();

      if (data.status === 'success') {
        set({
          infrastructureCosts: data.data,
          infrastructureCostPagination: data.pagination,
          infrastructureCostLoading: false,
        });
      } else {
        set({
          infrastructureCostError: data.message,
          infrastructureCostLoading: false,
        });
      }
    } catch (error) {
      set({
        infrastructureCostError: 'Failed to fetch infrastructure costs',
        infrastructureCostLoading: false,
      });
    }
  },

  searchInfrastructureCosts: async (filters) => {
    set({ infrastructureCostLoading: true, infrastructureCostError: null });
    try {
      const response = await fetch(
        `${API_BASE_URL}/rc/infrastructure-cost/search`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(filters),
        }
      );
      const data = await response.json();

      if (data.status === 'success') {
        set({
          infrastructureCosts: data.data,
          infrastructureCostPagination: data.pagination,
          infrastructureCostLoading: false,
        });
      } else {
        set({
          infrastructureCostError: data.message,
          infrastructureCostLoading: false,
        });
      }
    } catch (error) {
      set({
        infrastructureCostError: 'Failed to search infrastructure costs',
        infrastructureCostLoading: false,
      });
    }
  },

  // Lookup Actions
  fetchLookups: async () => {
    set({ lookupsLoading: true });
    try {
      const [
        statesRes,
        districtsRes,
        buildingTypesRes,
        developmentTypesRes,
        soilTypesRes,
        terrainTypesRes,
      ] = await Promise.all([
        fetch(`${API_BASE_URL}/rc/states`),
        fetch(`${API_BASE_URL}/rc/districts`),
        fetch(`${API_BASE_URL}/rc/building-types`),
        fetch(`${API_BASE_URL}/rc/development-types`),
        fetch(`${API_BASE_URL}/rc/soil-types`),
        fetch(`${API_BASE_URL}/rc/terrain-types`),
      ]);

      const [
        statesData,
        districtsData,
        buildingTypesData,
        developmentTypesData,
        soilTypesData,
        terrainTypesData,
      ] = await Promise.all([
        statesRes.json(),
        districtsRes.json(),
        buildingTypesRes.json(),
        developmentTypesRes.json(),
        soilTypesRes.json(),
        terrainTypesRes.json(),
      ]);

      set({
        states: statesData.data || [],
        districts: districtsData.data || [],
        buildingTypes: buildingTypesData.data || [],
        developmentTypes: developmentTypesData.data || [],
        soilTypes: soilTypesData.data || [],
        terrainTypes: terrainTypesData.data || [],
        lookupsLoading: false,
      });
    } catch (error) {
      console.error('Failed to fetch lookups:', error);
      set({ lookupsLoading: false });
    }
  },

  fetchDistrictsByState: async (stateId: number) => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/rc/districts/state/${stateId}`
      );
      const data = await response.json();
      return data.data || [];
    } catch (error) {
      console.error('Failed to fetch districts:', error);
      return [];
    }
  },
}));