'use client';

import { useEffect, useState } from 'react';
import { startOfYear, endOfYear, format } from 'date-fns';
import { useUtilsStore } from '@/store/global/utils'; // Import useUtilsStore

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  PlusIcon,
  LogIn as Logs,
  Clock,
  ArchiveX,
  Briefcase,
  FileCheck,
  FolderOpen,
  Layers,
  TrendingUp,
  Send,
  Search,
  CheckCircle,
  Loader,
  MessageSquare,
  UserCheck,
  Calendar
} from 'lucide-react';
import useAuthStore from '@/store/global/user';
import { useRouter } from 'next/navigation';
// import DataTableView from '@/components/DataTable/TableCases/DataTableView';
// import PeopleList from '@/components/Dashboard/PeopleList';
// import { Badge } from '@/components/ui/badge';
// import { useDashboardStore } from '@/store/global/Dashboard';
import { useRoleAuth } from '@/hooks/useRoleAuth';

const DashboardPage = () => {
  const router = useRouter();

  // Add state for selected year
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  // Generate array of years (e.g., last 2 years including current)
  const availableYears = Array.from({ length: 2 }, (_, i) => currentYear - i);

  const { isAuthorized, isLoading, userDetails } = useRoleAuth({
    allowedRoles: ['ADMIN', 'SA', 'VALR', 'APPR', 'OIC'],
    redirectTo: '/404',
  });

  const setDialogFNNewUserPopup = useUtilsStore(
    (state) => state.setFNewUserDialog
  );

  const handleAddNewUser = () => {
    setDialogFNNewUserPopup(true);
  };

  const yearStart = new Date(selectedYear, 0, 1);
  const yearEnd = new Date(selectedYear, 11, 31);

  const startDate = format(startOfYear(yearStart), 'dd/MM/yyyy');
  const endDate = format(endOfYear(yearEnd), 'dd/MM/yyyy');

  const getUserProfileInfo = useAuthStore((state) => state.userProfile);

  // Show loading while checking authorization
  if (isLoading) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-4">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
        <div>Checking access permissions...</div>
      </div>
    );
  }

  // If not authorized, show nothing (user will be redirected)
  if (!isAuthorized) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-4">
        <div>Redirecting...</div>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="py-4 text-center">
        <h1 className="font-bold text-2xl uppercase">
          {getUserProfileInfo?.[0]?.username &&
            `Welcome Back, ${getUserProfileInfo[0].username}`}
          <span
            className="px-2 inline-block animate-wave-continuous"
            role="img"
            aria-label="waving hand"
          >
            👋
          </span>
        </h1>
      </div>
    </div >
  );
};

export default DashboardPage;
