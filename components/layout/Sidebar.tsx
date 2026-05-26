'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/store/sidebar';
import storage from '@/components/utils/storageUtils';
import { getAccessTokenByApp, getUserById } from '@/services/api/applications';
import {
  LayoutDashboard,
  Building2,
  Tractor,
  TrafficCone,
  Landmark,
  ChevronDown,
  X,
  Laptop,
  Monitor,
  Loader2,
  MonitorCog,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

interface MenuItem {
  title: string;
  href?: string;
  icon?: React.ElementType;
  absolutePath?: boolean;
  onClick?: () => void;
  children?: MenuItem[];
}

interface AllowedModule {
  module_id: number;
  description: string;
  module_code: string;
  module_name: string;
}

const MODULE_COLOR_MAP: Record<string, { bg: string; ring: string; text: string }> = {
  HRIS: { bg: '#7c3aed', ring: 'rgba(124,58,237,0.2)', text: '#7c3aed' },
  TRAX: { bg: '#ea580c', ring: 'rgba(234,88,12,0.2)', text: '#ea580c' },
  VINEX: { bg: '#059669', ring: 'rgba(5,150,105,0.2)', text: '#059669' },
  RC: { bg: '#dc2626', ring: 'rgba(220,38,38,0.2)', text: '#dc2626' },
  SSO: { bg: '#64748b', ring: 'rgba(100,116,139,0.2)', text: '#94a3b8' },
};

const menuItems: MenuItem[] = [
  {
    title: 'Building Cost',
    icon: Landmark,
    children: [
      { title: 'Guideline', href: '/dashboard', icon: LayoutDashboard, absolutePath: true },
      { title: 'Building Cost', href: '/building-cost', icon: Building2, absolutePath: true },
      { title: 'Earthworks Cost', href: '/earthworks', icon: Tractor, absolutePath: true },
      { title: 'Infrastructure Cost', href: '/infrastructure-cost', icon: TrafficCone, absolutePath: true },
    ],
  },
  {
    title: 'Applications',
    href: '/user/applications',
    icon: Laptop,
    absolutePath: true,
    children: [
      {
        title: 'SSO',
        href: '/sso',
        icon: Monitor,
        absolutePath: true,
      },
      {
        title: 'TRAX',
        href: '/trax',
        icon: Monitor,
        absolutePath: true,
      },
      {
        title: 'VINEX',
        href: '/vinex',
        icon: Monitor,
        absolutePath: true,
      },
    ],
  },
  {
    title: 'Configuration',
    href: '/admin/configuration',
    icon: MonitorCog,
    absolutePath: true,
    children: [
      { title: 'Permissions', href: '/admin/configuration/permissions', icon: ShieldCheck, absolutePath: true },
      { title: 'Roles', href: '/admin/configuration/roles', icon: Users, absolutePath: true },
    ],
  },
];

function decodeJWT(token: string) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(window.atob(base64));
  } catch {
    return null;
  }
}

function NavItem({
  item,
  collapsed,
  parentPath = '',
}: {
  item: MenuItem;
  collapsed: boolean;
  parentPath?: string;
}) {
  const pathname = usePathname();

  const fullPath = item.absolutePath ? item.href : `${parentPath}${item.href || ''}`;

  const isRouteActive = (href?: string) =>
    href ? pathname === href || pathname.startsWith(`${href}/`) : false;

  const defaultOpen =
    item.children?.some((c) => {
      const childPath = c.absolutePath ? c.href : `${fullPath}${c.href || ''}`;
      return isRouteActive(childPath);
    }) ?? false;

  const [open, setOpen] = useState(defaultOpen);
  const hasActiveChild = item.children?.some((c) => {
    const childPath = c.absolutePath ? c.href : `${fullPath}${c.href || ''}`;
    return isRouteActive(childPath);
  }) ?? false;
  const isOpen = open || hasActiveChild;

  const isActive = item.href
    ? isRouteActive(fullPath)
    : (item.children?.some((c) => {
      const childPath = c.absolutePath ? c.href : `${fullPath}${c.href || ''}`;
      return isRouteActive(childPath);
    }) ?? false);

  if (item.children) {
    return (
      <div>
        <button
          onClick={() => setOpen((o) => !o)}
          className={cn(
            'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
            isActive
              ? 'bg-[var(--color-sidebar-active)] text-white'
              : 'text-[var(--color-sidebar-text)] hover:bg-[var(--color-sidebar-hover)] hover:text-white'
          )}
        >
          {item.icon && <item.icon className="h-4 w-4 shrink-0" />}
          {!collapsed && (
            <>
              <span className="flex-1 text-left font-medium">{item.title}</span>
              <ChevronDown
                className={cn('h-3.5 w-3.5 transition-transform', isOpen && 'rotate-180')}
              />
            </>
          )}
        </button>

        {!collapsed && isOpen && (
          <div className="ml-3 mt-0.5 space-y-0.5 border-l border-[var(--color-sidebar-border)] pl-3">
            {item.children.map((child) => (
              child.onClick ? (
                <button
                  key={child.title}
                  onClick={child.onClick}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-md px-2 py-2 text-xs transition-colors text-left',
                    'text-[var(--color-sidebar-text)] hover:text-white'
                  )}
                >
                  {child.icon && <child.icon className="h-3.5 w-3.5 shrink-0" />}
                  {child.title}
                </button>
              ) : (
                <NavItem
                  key={child.title}
                  item={child}
                  collapsed={false}
                  parentPath={item.absolutePath ? '' : fullPath}
                />
              )
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={fullPath!}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
        isActive
          ? 'bg-[var(--color-sidebar-active)] text-white'
          : 'text-[var(--color-sidebar-text)] hover:bg-[var(--color-sidebar-hover)] hover:text-white'
      )}
    >
      {item.icon && <item.icon className="h-4 w-4 shrink-0" />}
      {!collapsed && <span className="font-medium">{item.title}</span>}
    </Link>
  );
}

export function Sidebar() {
  const { isCollapsed, isMobileOpen, closeMobile } = useSidebarStore();
  const [allowedModules, setAllowedModules] = useState<AllowedModule[]>([]);
  const [modulesLoading, setModulesLoading] = useState(true);
  const [appLinkBusy, setAppLinkBusy] = useState<number | null>(null);
  const [logoDropdownOpen, setLogoDropdownOpen] = useState(false);
  const logoDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (logoDropdownRef.current && !logoDropdownRef.current.contains(event.target as Node)) {
        setLogoDropdownOpen(false);
      }
    };
    if (logoDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [logoDropdownOpen]);

  useEffect(() => {
    const fetchModules = async () => {
      try {
        const SSOToken = storage.getItem('sso_token') as string;
        if (!SSOToken) return;
        const decodedToken = decodeJWT(SSOToken);
        if (!decodedToken?.userId) return;
        const result = await getUserById(decodedToken.userId);
        if (result.status === 'ok') {
          const modules = result.data?.data?.[0]?.allowed_modules;
          if (Array.isArray(modules)) {
            setAllowedModules(modules.filter((m: AllowedModule) => m.module_code !== 'RC_APP'));
          }
        }
      } catch {
        // silent
      } finally {
        setModulesLoading(false);
      }
    };
    fetchModules();
  }, []);

  const handleModuleClick = async (module: AllowedModule) => {
    if (appLinkBusy !== null) return;
    const SSOToken = storage.getItem('sso_token') as string;
    const decodedToken = decodeJWT(SSOToken);
    const sso_user_id = decodedToken?.userId;
    const sso_username = decodedToken?.username;

    if (!sso_user_id || !sso_username) {
      alert('Unable to authenticate. Please refresh and try again.');
      return;
    }

    setAppLinkBusy(module.module_id);
    try {
      const result = await getAccessTokenByApp(
        sso_username,
        module.module_name,
        module.module_id,
        sso_user_id
      );

      if (result.status !== 'error') {
        const token = result.data.token;
        const decodedAccessToken = decodeJWT(token);
        const sessionId = decodedAccessToken?.sessionId;
        let url_link: string;

        switch (module.module_id) {
          case 1:
            url_link = `${process.env.NEXT_PUBLIC_SSO_URL}${sessionId}`;
            break;
          case 2:
            url_link = `${process.env.NEXT_PUBLIC_HRIS_URL}${sessionId}`;
            break;
          case 3:
            url_link = `${process.env.NEXT_PUBLIC_TRAX_URL}${sessionId}`;
            break;
          case 4:
            url_link = `${process.env.NEXT_PUBLIC_VINEX_URL}${sessionId}`;
            break;
          case 5:
            url_link = `${process.env.NEXT_PUBLIC_RC_URL}${sessionId}`;
            break;
          default:
            url_link = result.data.modulePath + '?token=' + token;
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

  const dynamicNavItems = menuItems.map((item) => {
    if (item.title !== 'Applications') return item;

    const dynamicChildren = modulesLoading
      ? [{ title: 'Loading...', icon: Loader2 }]
      : allowedModules.map((module) => ({
          title: module.module_name,
          icon: appLinkBusy === module.module_id ? Loader2 : Monitor,
          absolutePath: true,
          onClick: () => handleModuleClick(module),
        }));

    return { ...item, children: dynamicChildren };
  });

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={closeMobile}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex flex-col bg-[var(--color-sidebar-bg)] sidebar-transition',
          isCollapsed ? 'w-16' : 'w-[220px]',
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Logo */}
        <div className="flex h-[56px] items-center border-b border-[var(--color-sidebar-border)] px-4">
          {!isCollapsed && (
            <div className="relative" ref={logoDropdownRef}>
              <button
                onClick={() => setLogoDropdownOpen((open) => !open)}
                className="flex items-center gap-1.5 rounded-lg px-1.5 py-1 transition-colors hover:bg-white/10"
              >
                <span className="truncate text-sm font-semibold text-white">Resource Centre</span>
                <ChevronDown
                  className={cn(
                    'h-3 w-3 text-white/70 transition-transform',
                    logoDropdownOpen && 'rotate-180'
                  )}
                />
              </button>

              {logoDropdownOpen && (
                <div className="absolute left-0 top-full mt-1 w-52 rounded-lg border border-[var(--color-sidebar-border)] bg-[var(--color-sidebar-bg)] shadow-xl z-50">
                  <div className="px-3 py-2 border-b border-[var(--color-sidebar-border)]">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 select-none">
                      Quick Links
                    </p>
                  </div>

                  {modulesLoading ? (
                    <div className="flex items-center justify-center py-5">
                      <Loader2 className="h-4 w-4 animate-spin text-slate-400" />
                    </div>
                  ) : allowedModules.length === 0 ? (
                    <p className="px-3 py-4 text-xs text-slate-400">No other apps available</p>
                  ) : (
                    <div className="py-1">
                      {allowedModules.map((module) => {
                        const colors = MODULE_COLOR_MAP[module.module_name];
                        const isLoading = appLinkBusy === module.module_id;
                        return (
                          <button
                            key={module.module_id}
                            onClick={() => { setLogoDropdownOpen(false); void handleModuleClick(module); }}
                            disabled={appLinkBusy !== null}
                            className="flex w-full items-center gap-2.5 px-3 py-2.5 text-sm transition-colors hover:bg-white/10 disabled:opacity-40 disabled:cursor-not-allowed"
                          >
                            {isLoading ? (
                              <Loader2 className="h-5 w-5 animate-spin text-slate-400 shrink-0" />
                            ) : (
                              <span
                                className="flex h-5 w-5 items-center justify-center rounded text-[9px] font-bold text-white leading-none shrink-0"
                                style={{ backgroundColor: colors?.bg ?? '#64748b' }}
                              >
                                {module.module_name.charAt(0)}
                              </span>
                            )}
                            <span
                              className="font-medium"
                              style={{ color: colors?.text ?? '#94a3b8' }}
                            >
                              {module.module_name}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
          {isMobileOpen && (
            <button
              onClick={closeMobile}
              className="ml-auto rounded-lg p-1 text-slate-400 hover:text-white lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {dynamicNavItems.map((item) => (
            <NavItem key={item.title} item={item} collapsed={isCollapsed} />
          ))}
        </nav>
      </aside>
    </>
  );
}
