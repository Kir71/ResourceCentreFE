import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/store/global/user';
import { create } from 'apisauce';

interface DashboardSpecificUserStats {
  username: string;
  startDate: string;
  endDate: string;
}

const api = create({
  baseURL: process.env.NEXT_PUBLIC_APP_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

//Logout user when receive 401 / error
api.addResponseTransform((response) => {
  if (response.status === 401) {
    window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
    useAuthStore.getState().logout();
  }
});

export const getLocationBranch = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/vims/ref/branch-locations');
  return response;
};

export const getCountryStates = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/vims/states');
  return response;
};

export const getCodeType = async () => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/vims/reportTypes');
  return response;
};

export const getCountry = async () => {
  const authToken = storage.getItem('sso_token');
  // console.log('BASE URL', api.getBaseURL() + '/vims/ref/countries');
  // console.log('GET_TOKEN', authToken);
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/vims/countries');
  return response;
};

export const getReligion = async () => {
  const authToken = storage.getItem('sso_token');
  // console.log('BASE URL', api.getBaseURL() + '/vims/ref/religions');
  // console.log('GET_TOKEN', authToken);
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/vims/ref/religions');
  return response;
};

export const getTitles = async () => {
  const authToken = storage.getItem('sso_token');
  // console.log('BASE URL', api.getBaseURL() + '/vims/ref/titles');
  // console.log('GET_TOKEN', authToken);
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/vims/ref/titles');
  return response;
};

export const getPositions = async () => {
  const authToken = storage.getItem('sso_token');
  // console.log('BASE URL', api.getBaseURL() + '/vims/ref/positions');
  // console.log('GET_TOKEN', authToken);
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/vims/ref/positions');
  return response;
};

export const getRefRoles = async () => {
  const authToken = storage.getItem('sso_token');
  // console.log('BASE URL', api.getBaseURL() + '/vims/ref/roles');
  // console.log('GET_TOKEN', authToken);
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get('/vims/ref/roles');
  return response;
};

export const getDashboardAllDataStats = async (
  startDate: string,
  endDate: string
) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    `/vims/dashboard?startDate=${startDate}&endDate=${endDate}`
  );
  return response;
};

export const getDashboardSpecificUserStats = async ({
  username,
  startDate,
  endDate,
}: DashboardSpecificUserStats) => {
  const authToken = storage.getItem('sso_token');
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    `/vims/dashboard/${username}?startDate=${startDate}&endDate=${endDate}`
  );
  return response;
};

export const getBranchUserList = async (location_code: string) => {
  const authToken = storage.getItem('sso_token');
  // console.log(
  //   'BASE URL',
  //   api.getBaseURL() + `/vims/users/branch/${location_code}`
  // );
  // console.log('GET_TOKEN', authToken);
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(
    `/vims/users/branch/group-code/${location_code}`
  );
  return response;
};

export const getAllValuerList = async () => {
  const authToken = storage.getItem('sso_token');
  // console.log('BASE URL', api.getBaseURL() + `/vims/valuers`);
  // console.log('GET_TOKEN', authToken);
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/vims/valuers`);
  return response;
};

export const getAllValuerListByBranch = async (location_code: string) => {
  const authToken = storage.getItem('sso_token');
  // console.log(
  //   'BASE URL',
  //   api.getBaseURL() + `/vims/valuers/branch/${location_code}`
  // );
  // console.log('GET_TOKEN', authToken);
  api.setHeader('Authorization', `Bearer ${authToken}`);
  const response = await api.get(`/vims/valuers/branch/group-code/${location_code}`);
  return response;
};
