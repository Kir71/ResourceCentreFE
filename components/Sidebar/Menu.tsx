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
import { useEffect, useState, useMemo } from 'react';

const menuItems = [
  {
    title: 'Dashboard',
    href: '/',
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
  const [activeMenu, setActiveMenu] = useState('');
  const [urlPrefix, setUrlPrefix] = useState('');
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  const getAuthStore = useAuthStore((state) => state);
  const userDetails = useAuthStore((state) => state.userDetails);

  const allowedMenuItems = useMemo(() => {
    return menuItems.filter((item) => {

      // Show all other items for ADMIN and SA
      return true;
    });
  }, [userDetails?.role]);

  useEffect(() => {
    const prefix = pathName.split('/')[1];
    setUrlPrefix(`/${prefix}`);

    const path = pathName.replace(`/${prefix}`, '') || '/';
    setActiveMenu(path);

  }, [pathName]); // Only depend on pathName

  const toggleMenu = (href: string) => {
    setExpandedMenus((prev) =>
      prev.includes(href)
        ? prev.filter((item) => item !== href)
        : [...prev, href]
    );
  };

  const isParentActive = (item: any) => {
    if (item.children) {
      return item.children.some((child: any) => child.href === activeMenu);
    }
    return false;
  };

  return (
    <div className="mt-4 text-sm">
      <div className="flex flex-col gap-2">
        <span className="hidden lg:block text-gray-500 font-medium my-2 px-4">
          Main Menu
        </span>
        {allowedMenuItems.map((item, index) => {
          const fullUrl =
            urlPrefix === '/' ? item.href : `${urlPrefix}${item.href}`;
          const isActive = activeMenu === item.href;
          const isExpanded = expandedMenus.includes(item.href);
          const hasActiveChild = isParentActive(item);

          return (
            <div key={index}>
                <Link
                  href={fullUrl}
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
