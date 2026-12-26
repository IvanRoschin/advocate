'use client';

import { SessionProvider } from 'next-auth/react';
import { Suspense } from 'react';
import { Toaster } from 'sonner';

import { RouteLoadingReset } from '../components/common/RouteLoadingReset';
import { PremiumLoader } from '../components/ui/loader/PremiumLoader';
import { TopProgressBar } from '../components/ui/top-progress/TopProgressBar';
import { LoadingProvider } from './LoadingProvider';
import { PageTransition } from './PageTransition';
import { ThemeStoreProvider } from './ThemeStoreProvider';
import UserProvider from './UserProvider';

interface ProvidersProps {
  children: React.ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  return (
    <SessionProvider>
      <ThemeStoreProvider>
        <LoadingProvider>
          <TopProgressBar />
          <PremiumLoader />

          {/* Suspense лише навколо useSearchParams: якщо загорнути й children,
              відповідь піде зі статусом 200 ще до notFound() на сторінці. */}
          <Suspense fallback={null}>
            <RouteLoadingReset />
          </Suspense>
          <UserProvider>
            <PageTransition>{children}</PageTransition>
          </UserProvider>

          <Toaster position="top-right" richColors />
        </LoadingProvider>
      </ThemeStoreProvider>
    </SessionProvider>
  );
}
