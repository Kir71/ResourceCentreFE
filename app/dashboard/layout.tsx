'use client';
import Menu from '@/components/Sidebar/Menu';
import Navbar from '@/components/Header/Navbar';
import Image from 'next/image';
import Link from 'next/link';
import { useMenuStore } from '@/store/menu';
import DialogPopupUser from '@/components/utils/dialogPopupUser';

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const menuSidebarActive = useMenuStore((state) => state.menuSidebarActive);

  return (
    <div className="flex bg-[#F1F1F5] min-h-screen">
      {/*LEFT SIDEBAR*/}
      <div
        className={`transition-all duration-300 ease-in-out ${
          menuSidebarActive ? 'w-0' : 'w-[14%]'
        }`}
      >
        <div
          className={`w-[14%] fixed z-0 h-full transition-transform duration-300 ease-in-out ${
            menuSidebarActive ? '-translate-x-full' : 'translate-x-0'
          }`}
        >
          <div className="pb-0 py-9 px-5">
            <div className="flex justify-between relative">
              <Link
                href="/"
                className="flex items-center justify-center lg:justify-start gap-2"
              >
                <Image src="/logo.png" alt="logo" width={32} height={32} />
              </Link>
            </div>
          </div>
          <Menu />
        </div>
      </div>
      {/*RIGHT CONTAINER*/}
      <div
        className={`z-10 overflow-auto transition-all duration-300 ease-in-out ${
          menuSidebarActive ? 'w-full' : 'w-[86%]'
        }`}
      >
        <div className="bg-white rounded-md m-4 min-h-[calc(100vh-2rem)]">
          <Navbar />
          {children}
        </div>
      </div>
      <DialogPopupUser />
    </div>
  );
}