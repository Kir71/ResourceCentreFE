'use client';

import { useSidebarStore } from '@/store/sidebar';
import { useLayoutStore } from '@/store/layout';
import { cn } from '@/lib/utils';
import {
  Menu,
  ChevronDown,
  LogOut,
  Settings,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Bell,
  Loader2,
} from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import useAuthStore from '@/store/global/user';
import { useSettingsTab } from '@/store/global/settingTab';
import { toast } from 'sonner';
import storage from '@/components/utils/storageUtils';
import axios from 'axios';
import { mockNotifications, type Notification } from '@/data/notificationsData';
import { Button } from '@/components/ui/button';

const domain = process.env.NEXT_PUBLIC_APP_URL;
const prodURLAuth = domain + '/sso/';

const MODULE_COLOR_MAP: Record<string, { bg: string; ring: string; text: string }> = {
  HRIS:  { bg: '#7c3aed', ring: 'rgba(124,58,237,0.2)', text: '#7c3aed' },
  TRAX:  { bg: '#ea580c', ring: 'rgba(234,88,12,0.2)',  text: '#ea580c' },
  VINEX: { bg: '#059669', ring: 'rgba(5,150,105,0.2)',  text: '#059669' },
  RC:    { bg: '#dc2626', ring: 'rgba(220,38,38,0.2)',  text: '#dc2626' },
  SSO:   { bg: '#0ea5e9', ring: 'rgba(14,165,233,0.2)', text: '#0ea5e9' },
};

interface AllowedModule {
  module_id: number;
  description: string;
  module_code: string;
  module_name: string;
}

function decodeJWT(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(window.atob(base64));
  } catch {
    return null;
  }
}

async function getAccessTokenByApp(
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
    const payload = { username, app, app_id, sso_user_id, ssoToken: SSOToken };
    const response = await axiosInstance.post('access-token-by-app', payload);
    return { status: 'ok', data: response.data };
  } catch (error: any) {
    return { status: 'error', errorMsg: error?.message || 'Unknown error' };
  }
}

async function getUserById(sso_user_id: string | number) {
  const SSOToken = storage.getItem('sso_token');
  const axiosInstance = axios.create({
    baseURL: prodURLAuth,
    headers: {
      Authorization: `Bearer ${SSOToken}`,
      'Content-Type': 'application/json',
    },
  });
  try {
    const response = await axiosInstance.get(`user/${sso_user_id}`);
    return { status: 'ok', data: response.data };
  } catch (error: any) {
    return { status: 'error', errorMsg: error?.message || 'Unknown error' };
  }
}

export function Header() {
  const { isCollapsed, toggle, toggleMobile } = useSidebarStore();
  const { isFullWidth, toggleFullWidth } = useLayoutStore();
  const { logout } = useAuthStore();
  const getUserProfileInfo = useAuthStore((state) => state.userDetails);
  const setActiveTab = useSettingsTab((s) => s.setActiveTab);
  const router = useRouter();
  const pathName = usePathname();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [allowedModules, setAllowedModules] = useState<AllowedModule[]>([]);
  const [modulesLoading, setModulesLoading] = useState(true);
  const [appLinkBusy, setAppLinkBusy] = useState<number | null>(null);
  const [readIds, setReadIds] = useState<Set<number>>(new Set());

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const urlPrefix = pathName.split('/')[1];

  const unreadCount = mockNotifications.filter(
    (n: Notification) => !readIds.has(n.id) && !n.read
  ).length;

  const recentNotifs = mockNotifications.slice(0, 5);

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    }
    if (dropdownOpen || notifOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [dropdownOpen, notifOpen]);

  // Fetch allowed modules
  useEffect(() => {
    const fetchModules = async () => {
      try {
        const SSOToken = storage.getItem('sso_token') as string;
        if (!SSOToken) { setModulesLoading(false); return; }
        const decoded = decodeJWT(SSOToken);
        if (!decoded?.userId) { setModulesLoading(false); return; }
        const result = await getUserById(decoded.userId);
        if (result.status === 'ok') {
          const userData = result.data?.data?.[0];
          const modules = userData?.allowed_modules;
          if (modules && Array.isArray(modules)) {
            setAllowedModules(modules.filter((m: AllowedModule) => m.module_code !== 'RC_APP'));
          }
        }
      } catch { /* silent */ } finally {
        setModulesLoading(false);
      }
    };
    fetchModules();
  }, []);

  const handleModuleClick = async (module: AllowedModule) => {
    if (appLinkBusy !== null) return;
    setAppLinkBusy(module.module_id);
    try {
      const SSOToken = storage.getItem('sso_token') as string;
      const decoded = decodeJWT(SSOToken);
      if (!decoded?.userId || !decoded?.username) {
        alert('Unable to authenticate. Please refresh and try again.');
        return;
      }
      const result = await getAccessTokenByApp(
        decoded.username,
        module.module_name,
        module.module_id,
        decoded.userId
      );
      if (result.status !== 'error') {
        const token = result.data.token;
        const decodedAccess = decodeJWT(token);
        const sessionId = decodedAccess?.sessionId;
        let url_link: string;
        switch (module.module_id) {
          case 1: url_link = `${process.env.NEXT_PUBLIC_SSO_URL}${sessionId}`; break;
          case 2: url_link = `${process.env.NEXT_PUBLIC_HRIS_URL}${sessionId}`; break;
          case 3: url_link = `${process.env.NEXT_PUBLIC_TRAX_URL}${sessionId}`; break;
          case 4: url_link = `${process.env.NEXT_PUBLIC_VINEX_URL}${sessionId}`; break;
          case 5: url_link = `${process.env.NEXT_PUBLIC_RC_URL}${sessionId}`; break;
          default: url_link = result.data.modulePath + '?token=' + token;
        }
        window.open(new URL(url_link).toString(), '_blank', 'noopener,noreferrer');
      } else {
        alert(`Failed to navigate to ${module.module_name}. Please contact System Administrator.`);
      }
    } catch (err) {
      console.error('Failed to open application:', err);
    } finally {
      setAppLinkBusy(null);
    }
  };

  const handleSSOHomepageClick = async () => {
    const SSOToken = storage.getItem('sso_token') as string;
    const decodedToken = decodeJWT(SSOToken);
    const result = await getAccessTokenByApp(
      decodedToken.username,
      'SSO',
      1,
      decodedToken.userId
    );
    if (result.status !== 'error') {
      const token = result.data.token;
      let url_link: string;
      const isDevelopment =
        process.env.NEXT_PUBLIC_APP_ENV === 'development' ||
        process.env.NODE_ENV === 'development';
      if (window.location.hostname === 'localhost') {
        url_link = 'http://localhost:3000/sso?token=' + token;
      } else if (isDevelopment || process.env.NEXT_PUBLIC_APP_ENV === 'production') {
        url_link = process.env.NEXT_PUBLIC_SSO_URL + token;
      } else {
        url_link = result.data.modulePath + '?token=' + token;
      }
      window.location.href = new URL(url_link).toString();
    } else {
      alert('Failed to return to SSO Module. Please contact System Administrator.');
    }
  };

  const handleLogOut = async () => {
    try {
      logout();
      setDropdownOpen(false);
      toast.success('Successfully logged out. Redirecting...');
      window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
    } catch {
      toast.error('Uh oh! Something went wrong.');
    }
  };

  const initials = getUserProfileInfo?.username?.slice(0, 2).toUpperCase() ?? 'RC';

  return (
    <header
      className={cn(
        'fixed right-0 top-0 z-20 flex h-[56px] items-center gap-4 border-b border-[var(--color-border)] bg-white px-4 transition-all duration-200',
        isCollapsed ? 'left-16' : 'left-[220px]',
        'max-lg:left-0'
      )}
    >
      {/* Hamburger */}
      <button
        onClick={() => { toggle(); toggleMobile(); }}
        className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        aria-label="Toggle sidebar"
      >
        <Menu className="h-5 w-5" />
      </button>

      {/* Application Quick Links — inline pill buttons */}
      {!modulesLoading && allowedModules.length > 0 && (
        <div className="hidden sm:flex items-center gap-0.5 border-l border-[var(--color-border)] pl-3">
          <span className="mr-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-400 select-none">
            Apps
          </span>
          {allowedModules.map((module) => {
            const colors = MODULE_COLOR_MAP[module.module_name];
            const isLoading = appLinkBusy === module.module_id;
            return (
              <button
                key={module.module_id}
                onClick={() => handleModuleClick(module)}
                disabled={appLinkBusy !== null}
                title={module.module_name}
                style={
                  colors
                    ? ({ '--app-bg': colors.bg, '--app-ring': colors.ring } as React.CSSProperties)
                    : undefined
                }
                className={cn(
                  'group relative flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-all duration-150',
                  'border border-transparent hover:border-[var(--app-ring,#e2e8f0)]',
                  'bg-slate-50 hover:bg-[color-mix(in_srgb,var(--app-bg,#64748b)_8%,white)]',
                  'text-slate-500 hover:text-[var(--app-bg,#0f172a)]',
                  'disabled:opacity-40 disabled:cursor-not-allowed',
                  isLoading && 'opacity-70'
                )}
              >
                {isLoading ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <span
                    className="flex h-4 w-4 items-center justify-center rounded text-[9px] font-bold text-white leading-none shrink-0"
                    style={colors ? { backgroundColor: colors.bg } : { backgroundColor: '#64748b' }}
                  >
                    {module.module_name.charAt(0)}
                  </span>
                )}
                <span>{module.module_name}</span>
                {/* Hover underline indicator */}
                <span
                  className="absolute bottom-0.5 left-1/2 h-0.5 w-0 -translate-x-1/2 rounded-full transition-all duration-150 group-hover:w-4"
                  style={colors ? { backgroundColor: colors.bg } : undefined}
                />
              </button>
            );
          })}
        </div>
      )}

      <div className="flex-1" />

      {/* Full-width toggle */}
      <button
        onClick={toggleFullWidth}
        title={isFullWidth ? 'Collapse to fixed width' : 'Expand to full width'}
        className="hidden lg:flex items-center justify-center rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
        aria-label="Toggle full width"
      >
        {isFullWidth ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
      </button>

      {/* Bell / Notifications */}
      <div className="relative" ref={notifRef}>
        <button
          onClick={() => setNotifOpen(!notifOpen)}
          className="rounded-lg p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
          title="Notifications"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-full mt-2 w-80 rounded-lg border border-[var(--color-border)] bg-white shadow-lg z-50 flex flex-col max-h-96">
            <div className="border-b border-[var(--color-border)] px-4 py-3 flex-shrink-0">
              <p className="text-sm font-semibold text-slate-900">Notifications</p>
            </div>
            <div className="flex-1 overflow-y-auto">
              {recentNotifs.length === 0 ? (
                <div className="p-8 text-center text-slate-400">
                  <p>No notifications</p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--color-border)]">
                  {recentNotifs.map((n: Notification) => {
                    const isRead = readIds.has(n.id) || n.read;
                    return (
                      <div
                        key={n.id}
                        className={`p-4 hover:bg-slate-50 cursor-pointer transition-colors ${!isRead ? 'bg-blue-50/50' : ''}`}
                        onClick={() => setReadIds((prev) => new Set([...prev, n.id]))}
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-1 space-y-1">
                            <p className="text-sm font-medium leading-none">{n.title}</p>
                            <p className="text-sm text-slate-600">{n.body}</p>
                            <p className="text-xs text-slate-500">{n.time}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            {unreadCount > 0 && (
              <div className="border-t border-[var(--color-border)] p-2 flex-shrink-0">
                <Button
                  variant="ghost"
                  className="w-full"
                  onClick={() => { setNotifOpen(false); router.push('/notifications'); }}
                >
                  View all notifications
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* User menu */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="flex items-center gap-2 rounded-lg p-1.5 transition-colors hover:bg-slate-100"
          aria-label="User menu"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#dc2626] text-xs font-bold text-white">
            {initials}
          </div>
          <span className="hidden text-sm font-medium text-slate-700 sm:inline">
            {getUserProfileInfo?.username?.split(' ')[0] ?? 'User'}
          </span>
          <ChevronDown
            className={cn('h-3 w-3 text-slate-400 transition-transform', dropdownOpen && 'rotate-180')}
          />
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-[var(--color-border)] bg-white shadow-lg">
            {/* User info */}
            <div className="border-b border-[var(--color-border)] px-4 py-3">
              <p className="text-sm font-semibold text-slate-900">
                {getUserProfileInfo?.username ?? 'User'}
              </p>
              {getUserProfileInfo?.email && (
                <p className="text-xs text-slate-500 mt-0.5">{getUserProfileInfo.email}</p>
              )}
            </div>

            {/* Menu items */}
            <div className="py-1">
              <button
                onClick={() => { handleSSOHomepageClick(); setDropdownOpen(false); }}
                className="flex w-full items-center gap-3 px-4 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50"
              >
                <LayoutGrid className="h-4 w-4 text-slate-400" />
                <span>Homepage</span>
              </button>
              <button
                onClick={() => {
                  setActiveTab('profile');
                  router.push(`/${urlPrefix}/setting#profile`);
                  setDropdownOpen(false);
                }}
                className="flex w-full items-center gap-3 px-4 py-2 text-sm text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Settings className="h-4 w-4 text-slate-400" />
                <span>Settings</span>
              </button>
            </div>

            {/* Divider */}
            <div className="border-t border-[var(--color-border)]" />

            {/* Logout */}
            <div className="py-1">
              <button
                onClick={handleLogOut}
                className="flex w-full items-center gap-3 px-4 py-2 text-sm text-red-600 transition-colors hover:bg-red-50"
              >
                <LogOut className="h-4 w-4 text-red-500" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
