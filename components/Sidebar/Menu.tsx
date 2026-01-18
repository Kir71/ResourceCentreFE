'use client';

import useAuthStore from '@/store/global/user';
import {
  LayoutDashboard,
  Building2,
  Tractor,
  TrafficCone
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo } from 'react';

const menuItems = [
  {
    title: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Building Cost',
    href: '/building-cost',
    icon: Building2,
  },
  {
    title: 'Earthworks',
    href: '/earthworks',
    icon: Tractor,
  },
  {
    title: 'Infrastructure Cost',
    href: '/infrastructure-cost',
    icon: TrafficCone,
  }
];

const Menu = () => {
  const pathName = usePathname();
  const userDetails = useAuthStore((state) => state.userDetails);

  const allowedMenuItems = useMemo(() => {
    return menuItems.filter((item) => {
      return true;
    });
  }, [userDetails?.role]);

  // Check if current path matches menu item or starts with it (for nested routes)
  const isActiveRoute = (href: string) => {
    if (href === '/dashboard') {
      return pathName === '/dashboard' || pathName === '/';
    }
    return pathName === href || pathName.startsWith(`${href}/`);
  };

  return (
    <div className="mt-4 text-sm">
      <div className="flex flex-col gap-2">
        <span className="hidden lg:block text-gray-500 font-medium my-2 px-4">
          Main Menu
        </span>
        {allowedMenuItems.map((item, index) => {
          const isActive = isActiveRoute(item.href);

          return (
            <div key={index}>
              <Link
                href={item.href}
                className={`flex items-center justify-center lg:justify-start gap-4 py-2 ${
                  isActive ? 'bg-gray-200' : ''
                } xs:justify-center mx-4 px-2 hover:bg-gray-300 rounded-md`}
              >
                {item.icon && (
                  <item.icon
                    size={18}
                    color={isActive ? '#3863C6' : 'black'}
                  />
                )}
                <span className="hidden lg:block font-medium">
                  {item.title}
                </span>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Menu;