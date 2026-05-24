'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSidebarStore } from '@/store/sidebar';
import useAuthStore from '@/store/global/user';
import {
  LayoutDashboard,
  Building2,
  Tractor,
  TrafficCone,
  Landmark,
  ChevronDown,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link2 from 'next/link';
import { useState, useEffect } from 'react';

interface NavItemDef {
  id: string;
  label: string;
  href?: string;
  icon: React.ElementType;
  children?: { id: string; label: string; href: string; icon: React.ElementType }[];
}

const navItems: NavItemDef[] = [
  {
    id: 'building-cost',
    label: 'Building Cost',
    icon: Landmark,
    children: [
      { id: 'guideline', label: 'Guideline', href: '/dashboard', icon: LayoutDashboard },
      { id: 'building-cost', label: 'Building Cost', href: '/building-cost', icon: Building2 },
      { id: 'earthworks', label: 'Earthworks Cost', href: '/earthworks', icon: Tractor },
      { id: 'infrastructure', label: 'Infrastructure Cost', href: '/infrastructure-cost', icon: TrafficCone },
    ],
  },
];

function NavItem({
  item,
  collapsed,
}: {
  item: NavItemDef;
  collapsed: boolean;
}) {
  const pathname = usePathname();

  const isChildActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  const defaultOpen =
    item.children?.some((c) => isChildActive(c.href)) ?? false;

  const [open, setOpen] = useState(defaultOpen);

  // Keep open state in sync when navigating
  useEffect(() => {
    if (item.children?.some((c) => isChildActive(c.href))) {
      setOpen(true);
    }
  }, [pathname]);

  const isActive = item.href
    ? pathname === item.href
    : (item.children?.some((c) => isChildActive(c.href)) ?? false);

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
          <item.icon className="h-4 w-4 shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left font-medium">{item.label}</span>
              <ChevronDown
                className={cn('h-3.5 w-3.5 transition-transform', open && 'rotate-180')}
              />
            </>
          )}
        </button>

        {!collapsed && open && (
          <div className="ml-3 mt-0.5 space-y-0.5 border-l border-[var(--color-sidebar-border)] pl-3">
            {item.children.map((child) => (
              <Link
                key={child.href}
                href={child.href}
                className={cn(
                  'flex items-center gap-2 rounded-md px-2 py-2 text-xs transition-colors',
                  isChildActive(child.href)
                    ? 'font-semibold text-[var(--color-brand-teal)]'
                    : 'text-[var(--color-sidebar-text)] hover:text-white'
                )}
              >
                <child.icon className="h-3.5 w-3.5 shrink-0" />
                {child.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <Link
      href={item.href!}
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors',
        isActive
          ? 'bg-[var(--color-sidebar-active)] text-white'
          : 'text-[var(--color-sidebar-text)] hover:bg-[var(--color-sidebar-hover)] hover:text-white'
      )}
    >
      <item.icon className="h-4 w-4 shrink-0" />
      {!collapsed && <span className="font-medium">{item.label}</span>}
    </Link>
  );
}

export function Sidebar() {
  const { isCollapsed, isMobileOpen, closeMobile } = useSidebarStore();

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
          <Link2
            href="/"
            className="flex items-center gap-2 overflow-hidden"
          >
            {!isCollapsed && (
              <span className="truncate text-sm font-semibold text-white">
                Resource Centre
              </span>
            )}
          </Link2>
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
          {navItems.map((item) => (
            <NavItem key={item.id} item={item} collapsed={isCollapsed} />
          ))}
        </nav>
      </aside>
    </>
  );
}
