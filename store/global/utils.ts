import { create } from 'zustand';
import {
  getAllValuerList,
  getAllValuerListByBranch,
  getBranchUserList,
  getCodeType,
  getCountry,
  getCountryStates,
  getLocationBranch,
  getPositions,
  getRefRoles,
  getReligion,
  getTitles,
} from '@/services/api/utils';

interface TitleData {
  data: {
    titles: TitleType[];
  };
}

interface PositionData {
  data: {
    positions: PositionsType[];
  };
}

interface ReligionData {
  data: {
    religions: ReligionType[];
  };
}

interface LocationData {
  data: {
    locations: LocationType[];
  };
}

interface StateData {
  data: {
    states: StateType[];
  };
}

interface CodeTypeData {
  data: {
    reportTypes: CodeType[];
  };
}

interface CountryTypeData {
  data: {
    countries: CountryType[];
  };
}

interface BranchUserTypeData {
  data: {
    user: userBranchType[];
  };
}

interface ValuersAllTypeData {
  data: {
    users: userValuer[];
  };
}

interface userValuer {
  user_id: number;
  username: string;
  name: string;
  email: null;
  role: string;
  location_code: string;
  is_active: boolean;
  created_at: string;
  last_login: null;
  department_id: string;
}

interface userBranchType {
  user_id: number;
  name: string;
  username: string;
  email: string;
  role: string;
  location_code: string;
  is_active: boolean;
  created_at: string;
  last_login: null;
  branch_code: string;
  branch_group_code: string;
  branch_id: number;
  branch_name: string;
  is_rv: string;
  code: string;
}

interface RolesTypeData {
  data: RolesType[];
}

interface RolesType {
  role_id: number;
  role_name: string;
  role_code: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: null;
}

interface TitleType {
  code: string;
  name: string;
}

interface PositionsType {
  code: string;
  name: string;
}

interface ReligionType {
  code: string;
  name: string;
}

interface LocationType {
  id: string;
  code: string;
  name: string;
}

interface StateType {
  code: string;
  name: string;
}

interface CodeType {
  id: number;
  code: string;
  description: string;
}

interface CountryType {
  code: string;
  name: string;
  iso_code: string;
  phone_code: string;
  is_active: boolean;
}

interface utilsPropType {
  dialogNewUser: boolean;
  titlesList: TitleType[];
  positionsList: PositionsType[];
  religionList: ReligionType[];
  countryList: CountryType[];
  locationList: LocationType[];
  stateCountryList: StateType[];
  codeTypeList: CodeType[];
  rolesList: RolesType[];
  branchUserList: userBranchType[];
  branchAssignUserList: userBranchType[];
  valuerList: userValuer[];
  valuerListByBranch: userValuer[];
  setFNewUserDialog: (value: boolean) => void;
  getFnRoles: () => Promise<void>;
  getFnTitles: () => Promise<void>;
  getFnPositions: () => Promise<void>;
  getFnReligion: () => Promise<void>;
  getFnLocationBranch: () => Promise<void>;
  getFnState: () => Promise<void>;
  getFnCodeType: () => Promise<void>;
  getFnCountry: () => Promise<void>;
  getFnBranchUserList: (location_code: string) => Promise<void>;
  getFnBranchAssignUserList: (location_code: string) => Promise<void>;
  getFnValuarUserList: () => Promise<void>;
  getFnValuarUserListByBranch: (location_code: string) => Promise<void>;
}

export const useUtilsStore = create<utilsPropType>((set) => ({
  dialogNewUser: false,
  titlesList: [],
  positionsList: [],
  religionList: [],
  countryList: [],
  locationList: [],
  stateCountryList: [],
  codeTypeList: [],
  rolesList: [],
  branchUserList: [],
  branchAssignUserList: [],
  valuerList: [],
  valuerListByBranch: [],
  setFNewUserDialog: async (value: boolean) => {
    set(() => ({
      dialogNewUser: value,
    }));
  },
  getFnRoles: async () => {
    const response = await getRefRoles();
    if (response.ok) {
      const fullResponse = response as RolesTypeData;
      set(() => ({
        rolesList: fullResponse.data,
      }));
    } else {
      console.error('Failed to fetch Roles');
    }
  },
  getFnTitles: async () => {
    const response = await getTitles();
    if (response.ok) {
      // console.log('Titles List:', response.data);
      const fullResponse = response.data as TitleData;
      set(() => ({
        titlesList: fullResponse.data.titles,
      }));
    } else {
      console.error('Failed to fetch Titles');
    }
  },
  getFnPositions: async () => {
    const response = await getPositions();
    if (response.ok) {
      // console.log('Positions List:', response.data);
      const fullResponse = response.data as PositionData;
      set(() => ({
        positionsList: fullResponse.data.positions,
      }));
    } else {
      console.error('Failed to fetch Positions');
    }
  },
  getFnReligion: async () => {
    const response = await getReligion();
    if (response.ok) {
      // console.log('religion List:', response.data);
      const fullResponse = response.data as ReligionData;
      set(() => ({
        religionList: fullResponse.data.religions,
      }));
    } else {
      console.error('Failed to fetch religion');
    }
  },
  getFnLocationBranch: async () => {
    const response = await getLocationBranch();
    if (response.ok) {
      // console.log('Location Branch List:', response.data);
      const fullResponse = response.data as LocationData;
      set(() => ({
        locationList: fullResponse.data.locations,
      }));
    } else {
      console.error('Failed to fetch location Branch');
    }
  },
  getFnState: async () => {
    const response = await getCountryStates();
    if (response.ok) {
      // console.log('State List:', response.data);
      const fullResponse = response.data as StateData;
      set(() => ({
        stateCountryList: fullResponse.data.states,
      }));
    } else {
      console.error('Failed to fetch state');
    }
  },
  getFnCodeType: async () => {
    const response = await getCodeType();
    if (response.ok) {
      // console.log('CodeType List:', response.data);
      const fullResponse = response.data as CodeTypeData;
      set(() => ({
        codeTypeList: fullResponse.data.reportTypes,
      }));
    } else {
      console.error('Failed to code Type');
    }
  },
  getFnCountry: async () => {
    const response = await getCountry();
    if (response.ok) {
      // console.log('Country List:', response.data);
      const fullResponse = response.data as CountryTypeData;
      set(() => ({
        countryList: fullResponse.data.countries,
      }));
    } else {
      console.error('Failed to fetch country');
    }
  },
  getFnBranchUserList: async (location_code) => {
    // console.log('Branch User location code:', location_code);
    const response = await getBranchUserList(location_code);
    if (response.ok) {
      // console.log('Branch User List:', response.data);
      const fullResponse = response.data as BranchUserTypeData;
      set(() => ({
        branchUserList: fullResponse.data?.user,
      }));
    } else {
      console.error('Failed to fetch branch user');
      set(() => ({
        branchUserList: [],
      }));
    }
  },
  getFnBranchAssignUserList: async (location_code) => {
    // console.log('Branch Assign User location code:', location_code);
    const response = await getBranchUserList(location_code);
    if (response.ok) {
      // console.log('Branch User List:', response.data);
      const fullResponse = response.data as BranchUserTypeData;
      set(() => ({
        branchAssignUserList: fullResponse.data.user,
      }));
    } else {
      console.error('Failed to fetch branch assign user');
      set(() => ({
        branchAssignUserList: [],
      }));
    }
  },
  getFnValuarUserList: async () => {
    const response = await getAllValuerList();
    if (response.ok) {
      const fullResponse = response.data as ValuersAllTypeData;
      set(() => ({
        valuerList: fullResponse.data.users,
      }));
    } else {
      console.error('Failed to fetch all valuer assign user');
      set(() => ({
        valuerList: [],
      }));
    }
  },
  getFnValuarUserListByBranch: async (location_code) => {
    const response = await getAllValuerListByBranch(location_code);
    if (response.ok) {
      const fullResponse = response.data as ValuersAllTypeData;
      set(() => ({
        valuerListByBranch: fullResponse.data.users,
      }));
    } else {
      console.error('Failed to fetch branch valuer assign user');
      set(() => ({
        valuerListByBranch: [],
      }));
    }
  },
}));
