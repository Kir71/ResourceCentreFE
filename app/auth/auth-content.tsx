'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import storage from '@/components/utils/storageUtils';
import useAuthStore from '@/store/global/user';
import { getSessionToken } from '@/services/api/auth';

export default function AuthContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [hasRouted, setHasRouted] = useState(false);

  const getJWTProfile = useAuthStore((state) => state.getJwtUserProfile);
  const getFnUserDetails = useAuthStore((state) => state.getFnUserDetails);
  const userProfile = useAuthStore((state) => state.userProfile);
  const userDetails = useAuthStore((state) => state.userDetails);

  // Helper function to handle routing based on role
  const routeBasedOnRole = (role: string) => {
    if (hasRouted) return;

    setHasRouted(true);
    router.push('/dashboard');

  };

  useEffect(() => {
    const handleAuth = async () => {
      try {
        const sessionId: string | null = searchParams.get('session');

        if (!sessionId) {
          setError('No session ID provided');
          window.location.href =
            process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
          return;
        }

        // Call getSessionToken API to get the JWT token
        const response = await getSessionToken({
          sessionId: sessionId,
          app: 'RC',
        });

        //console.log("response", response.data)

        if (!response.data) {
          setError('Failed to get session token');
          setIsLoading(false);
          window.location.href =
            process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
          return;
        }

        // Type-safe destructuring
        const { token, expiresIn } = response.data;

        if (!token) {
          setError('No token received from server');
          setIsLoading(false);
          window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
          return;
        }

        // Store the token
        storage.setItem('sso_token', token);
        storage.setItem('sso_expires_in', expiresIn?.toString() || '3600');
        storage.setItem('loggedIn', '1');

        // Get JWT profile
        getJWTProfile(token);

        setTimeout(async () => {
          const currentUserProfile = useAuthStore.getState().userProfile;

          if (currentUserProfile && currentUserProfile[0]?.userId) {
            await getFnUserDetails(currentUserProfile[0].userId);

            setTimeout(() => {
              const currentUserDetails = useAuthStore.getState().userDetails;

              if (currentUserDetails?.role) {
                routeBasedOnRole(currentUserDetails.role);
              } else {
                setError('Unable to determine user role');
              }
              setIsLoading(false);
            }, 500);
          } else {
            setError('Unable to extract user information from token');
            setIsLoading(false);
          }
        }, 500);
      } catch (err) {
        console.error('Authentication error:', err);
        setError('Authentication failed');
        setIsLoading(false);
        window.location.href = process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login';
      }
    };

    handleAuth();
  }, [searchParams, router, getJWTProfile, getFnUserDetails]);

  useEffect(() => {
    if (userDetails?.role && !isLoading && !hasRouted) {
      routeBasedOnRole(userDetails.role);
    }
  }, [userDetails, router, isLoading, hasRouted]);

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center h-64 gap-4">
        <div className="text-red-500 text-center">
          <p className="text-lg font-semibold">Authentication Error</p>
          <p className="text-sm">{error}</p>
        </div>
        <button
          onClick={() =>
          (window.location.href =
            process.env.NEXT_PUBLIC_SIGNOUT_URL || '/login')
          }
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Return to Login
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col justify-center items-center h-64 gap-4">
      <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
      <div>
        {userProfile ? 'Fetching user details...' : 'Authenticating...'}
      </div>
      {userDetails && (
        <div className="text-sm text-gray-600">
          Welcome, {userDetails.name || userDetails.username}
        </div>
      )}
    </div>
  );
}