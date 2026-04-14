'use client';

import useAuthStore from '@/store/global/user';
import {
  LayoutDashboard,
  Building2,
  Tractor,
  TrafficCone,
  ChevronDown,
  ChevronRight,
  Landmark,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo, useState, useEffect } from 'react';

interface MenuItem {
  title: string;
  href?: string;
  icon: any;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  {
    title: 'Building Cost',
    icon: Landmark,
    children: [
      {
        title: 'Guideline',
        href: '/dashboard',
        icon: LayoutDashboard,
      },
      {
        title: 'Building Cost',
        href: '/building-cost',
        icon: Building2,
      },
      {
        title: 'Earthworks Cost',
        href: '/earthworks',
        icon: Tractor,
      },
      {
        title: 'Infrastructure Cost',
        href: '/infrastructure-cost',
        icon: TrafficCone,
      },
    ],
  },
];

const Menu = () => {
  const pathName = usePathname();
  const userDetails = useAuthStore((state) => state.userDetails);
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['Building Cost']);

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

  // Check if any child route is active
  const hasActiveChild = (children?: MenuItem[]) => {
    if (!children) return false;
    return children.some((child) => child.href && isActiveRoute(child.href));
  };

  // Auto-expand menu if a child route is active
  useEffect(() => {
    menuItems.forEach((item) => {
      if (item.children && hasActiveChild(item.children)) {
        setExpandedMenus((prev) => {
          if (!prev.includes(item.title)) {
            return [...prev, item.title];
          }
          return prev;
        });
      }
    });
  }, [pathName]);

  const toggleMenu = (title: string) => {
    setExpandedMenus((prev) =>
      prev.includes(title)
        ? prev.filter((t) => t !== title)
        : [...prev, title]
    );
  };

  const isMenuExpanded = (title: string) => expandedMenus.includes(title);

  return (
    <div className="mt-4 text-sm">
      <div className="flex flex-col gap-2">
        <span className="hidden lg:block text-gray-500 font-medium my-2 px-4">
          Main Menu
        </span>
        {allowedMenuItems.map((item, index) => {
          const hasChildren = item.children && item.children.length > 0;
          const isExpanded = isMenuExpanded(item.title);
          const isParentActive = hasChildren && hasActiveChild(item.children);

          // Menu item with children (collapsible)
          if (hasChildren) {
            return (
              <div key={index}>
                {/* Parent Menu Item */}
                <button
                  onClick={() => toggleMenu(item.title)}
                  className={`w-full flex items-center justify-center lg:justify-between gap-4 py-2 ${isParentActive ? 'bg-gray-100' : ''
                    } mx-4 px-2 hover:bg-gray-300 rounded-md`}
                  style={{ width: 'calc(100% - 2rem)' }}
                >
                  <div className="flex items-center gap-4">
                    {item.icon && (
                      <item.icon
                        size={18}
                        color={isParentActive ? '#3863C6' : 'black'}
                      />
                    )}
                    <span className="hidden lg:block font-medium">
                      {item.title}
                    </span>
                  </div>
                  <span className="hidden lg:block">
                    {isExpanded ? (
                      <ChevronDown size={16} />
                    ) : (
                      <ChevronRight size={16} />
                    )}
                  </span>
                </button>

                {/* Child Menu Items */}
                {isExpanded && (
                  <div className="ml-4 mt-1 flex flex-col gap-1">
                    {item.children?.map((child, childIndex) => {
                      const isActive = child.href ? isActiveRoute(child.href) : false;

                      return (
                        <Link
                          key={childIndex}
                          href={child.href || '#'}
                          className={`flex items-center justify-center lg:justify-start gap-4 py-2 ${isActive ? 'bg-gray-200' : ''
                            } mx-4 px-2 hover:bg-gray-300 rounded-md`}
                        >
                          {child.icon && (
                            <child.icon
                              size={16}
                              color={isActive ? '#3863C6' : 'gray'}
                            />
                          )}
                          <span className="hidden lg:block text-gray-700">
                            {child.title}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          // Regular menu item (no children)
          const isActive = item.href ? isActiveRoute(item.href) : false;

          return (
            <div key={index}>
              <Link
                href={item.href || '#'}
                className={`flex items-center justify-center lg:justify-start gap-4 py-2 ${isActive ? 'bg-gray-200' : ''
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
