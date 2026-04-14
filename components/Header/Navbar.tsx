'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Bell,
  BriefcaseBusiness,
  ChevronDown,
  LogOut,
  PanelLeft,
  PlusIcon,
  Settings,
  User,
  LayoutGrid,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { usePathname, useRouter } from 'next/navigation';
import useAuthStore from '@/store/global/user';
import { toast } from 'sonner';
import { useMenuStore } from '@/store/menu';
import { useUtilsStore } from '@/store/global/utils';
import { useSettingsTab } from '@/store/global/settingTab';
import storage from '../utils/storageUtils';

const domain = process.env.NEXT_PUBLIC_APP_URL;
const prodURLAuth = domain + '/sso/';

// Helper function to decode JWT token
export function decodeJWT(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(window.atob(base64));
    return payload;
  } catch (error) {
    console.error('Error decoding JWT:', error);
    return null;
  }
}

export async function getAccessTokenByApp(
  username: string,
  app: string,
  app_id: number,
  sso_user_id: string
) {
  const SSOToken = storage.getItem('sso_token');

  const axiosInstance = axios.create({
    baseURL: prodURLAuth,
    headers: {
      Authorization: `Bearer ${SSOToken}`,
      'Content-Type': 'application/json',
    },
  });

  try {
    const payload = Object.fromEntries(
      Object.entries({
        username: username,
        app: app,
        app_id: app_id,
        sso_user_id: sso_user_id,
        ssoToken: SSOToken,
      }).filter(([_, value]) => value !== undefined)
    );

    //console.log('getAccessTokenByApp payload', payload);

    const url = 'access-token-by-app';
    const response = await axiosInstance.post(url, payload);

    return { status: 'ok', data: response.data };
  } catch (error: any) {
    return {
      status: 'error',
      errorMsg: error?.message || 'An unknown error occurred',
    };
  }
}

const Navbar = () => {
  const router = useRouter();
  const pathName = usePathname();
  const [urlPath, setUrlPath] = useState('');
  const [urlPrefix, setUrlPrefix] = useState('');
  const { logout } = useAuthStore();
  const getUserProfileInfo = useAuthStore((state) => state.userDetails);
  const setActiveTab = useSettingsTab((s) => s.setActiveTab);

  const setDialogFNNewUserPopup = useUtilsStore(
    (state) => state.setFNewUserDialog
  );

  const handleSSOHomepageClick = async () => {
    const SSOToken = storage.getItem('sso_token') as string;
    const decodedToken = decodeJWT(SSOToken);
    const sso_user_id = decodedToken.userId;
    const sso_username = decodedToken.username;
    let token = '';

    const result = await getAccessTokenByApp(
      sso_username,
      'SSO',
      1,
      sso_user_id
    );
    //console.log('handleSSOHomepageClick result', result);
    if (result.status != 'error') {
      token = result.data.token;
      //Redirect to application
      let url_link;
      const isDevelopment = process.env.NEXT_PUBLIC_APP_ENV === 'development' || process.env.NODE_ENV === 'development'
      const isProduction = process.env.NEXT_PUBLIC_APP_ENV === 'production' || process.env.NODE_ENV === 'production'
      if (window.location.hostname === 'localhost') {
        url_link = 'http://localhost:3000/sso?token=' + token;
      }
      else if (isDevelopment || isProduction) {
        url_link = process.env.NEXT_PUBLIC_SSO_URL + token;
      }
      else {
        url_link = result.data.modulePath + '?token=' + token;
      }

      const url = new URL(url_link);
      window.location.href = url.toString();
    } else {
      alert(
        'Failed to return to SSO Module. Please contact System Administrator.'
      );
      return;
    }
  };

  const handleLogOut = async () => {
    try {
      await new Promise((resolve) => setTimeout(resolve, 400));
      logout();
      toast.success('Successfully Logout. Redirecting...');
      window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
    } catch (error) {
      toast.error('Uh oh! Something went wrong.');
    }
  };

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    const path = pathName.replace(`/${prefix}`, '') || '/';
    setUrlPath(path);
    setUrlPrefix(prefix);
  }, [pathName, urlPrefix]);

  const toggleSidebar = useMenuStore((state) => state.toggleSidebar);

  return (
    <>
      <div className="flex items-center justify-between p-4 ">
        {/* Title Menu */}
        <div
          className="flex items-center cursor-pointer mr-4"
          onClick={toggleSidebar}
        >
          <PanelLeft size={18} />
        </div>
        <div className="hidden md:flex ">
          <h1 className="text-lg font-medium w-[200px]">
            {urlPath == '/' ? 'Resource Centre' : <></>}
            {urlPath == '/setting' ? 'Setting' : <></>}
            {urlPath.includes('/configuration') && 'Configuration'}
          </h1>
        </div>
        {/* Notification Icon, Quick Link and User */}
        <div className="flex items-center gap-6 justify-end w-full">
          {/* <div className="bg-white rounded-full w-7 h-7 flex items-center justify-center cursor-pointer">
            <Button variant="outline">
              <Bell size={20} />
            </Button>
          </div> */}

          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center focus:outline-none rounded-full mr-2">
              <Avatar className="cursor-pointer">
                <AvatarFallback>
                  {getUserProfileInfo?.username &&
                    `${getUserProfileInfo.username.slice(0, 2)}`}
                </AvatarFallback>
              </Avatar>
              <ChevronDown className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleSSOHomepageClick()}>
                <LayoutGrid className="h-4 w-4" /> Homepage
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setActiveTab('profile');
                  router.push(`/${urlPrefix}/setting#profile`);
                }}
              >
                <Settings className="h-4 w-4" /> Settings
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-destructive"
                onClick={() => {
                  handleLogOut();
                }}
              >
                <LogOut className="h-4 w-4" /> Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
      <Separator className="bg-gray-200" />
    </>
  );
};

export default Navbar;
