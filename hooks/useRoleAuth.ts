'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import useAuthStore from '@/store/global/user';

interface UseRoleAuthOptions {
  allowedRoles: string[];
  redirectTo?: string;
}

export function useRoleAuth({
  allowedRoles,
  redirectTo = '/404',
}: UseRoleAuthOptions) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const getUserProfileInfo = useAuthStore((state) => state.userProfile);
  const userDetails = useAuthStore((state) => state.userDetails);
  const fetchUserDetails = useAuthStore((state) => state.getFnUserDetails);

  useEffect(() => {
    const checkAccess = async () => {
      const getSsoToken = localStorage.getItem('sso_token');

      if (!getSsoToken) {
        window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
        return;
      }

      if (getUserProfileInfo?.[0]?.userId && !userDetails) {
        await fetchUserDetails(getUserProfileInfo[0].userId);
        return;
      }

      // Check if user details are available
      if (userDetails) {
        //console.log('Checking access for role:', userDetails.role);
        //console.log('Allowed roles:', allowedRoles);

        if (allowedRoles.includes(userDetails.role)) {
          setIsAuthorized(true);
        } else {
          // console.log(
          //   'Unauthorized role:',
          //   userDetails.role,
          //   '- redirecting to',
          //   redirectTo
          // );
          router.replace(redirectTo);
          return;
        }
      }

      setIsLoading(false);
    };

    checkAccess();
  }, [
    getUserProfileInfo,
    userDetails,
    fetchUserDetails,
    router,
    allowedRoles,
    redirectTo,
  ]);

  return { isAuthorized, isLoading, userDetails };
}
