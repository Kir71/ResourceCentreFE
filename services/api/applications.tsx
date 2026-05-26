import axios from 'axios';
import type { AxiosError } from 'axios';
import storage from '@/components/utils/storageUtils';

const domain = process.env.NEXT_PUBLIC_APP_URL || '';
const prodURLAuth = `${domain.replace(/\/$/, '')}/sso/`;

export async function getAccessTokenByApp(
  username: string,
  app: string,
  app_id: number,
  sso_user_id: string | number
) {
  const SSOToken = storage.getItem('sso_token');

  const axiosInstance = axios.create({
    baseURL: prodURLAuth,
    timeout: 8000,
    headers: {
      Authorization: `Bearer ${SSOToken}`,
      'Content-Type': 'application/json',
    },
  });

  try {
    const payload = Object.fromEntries(
      Object.entries({
        username,
        app,
        app_id,
        sso_user_id: String(sso_user_id),
        ssoToken: SSOToken,
      }).filter(([, value]) => value !== undefined)
    );

    const response = await axiosInstance.post('access-token-by-app', payload);
    return { status: 'ok', data: response.data };
  } catch (error: unknown) {
    const axiosError = error as AxiosError;
    return {
      status: 'error',
      errorMsg: axiosError.message || 'An unknown error occurred',
    };
  }
}

export async function getUserById(sso_user_id: number | string) {
  const SSOToken = storage.getItem('sso_token');

  const axiosInstance = axios.create({
    baseURL: prodURLAuth,
    timeout: 8000,
    headers: {
      Authorization: `Bearer ${SSOToken}`,
      'Content-Type': 'application/json',
    },
  });

  try {
    const response = await axiosInstance.get(`user/${sso_user_id}`);
    return { status: 'ok', data: response.data };
  } catch (error: unknown) {
    const axiosError = error as AxiosError;
    return {
      status: 'error',
      errorMsg: axiosError.message || 'An unknown error occurred',
    };
  }
}
