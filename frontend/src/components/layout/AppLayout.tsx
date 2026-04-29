'use client';

import { usePathname } from 'next/navigation';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  
  // Routes that shouldn't have the main sidebar/header layout
  const noLayoutRoutes = ['/login', '/register', '/'];
  const isExamTaking = pathname.match(/^\/exams\/[a-zA-Z0-9-]+\/live$/);
  const isNoLayout = noLayoutRoutes.includes(pathname) || isExamTaking;
  const isAdmin = pathname.startsWith('/zenc-ops');

  if (!mounted) {
    return null; // Avoid hydration mismatch on layout switch
  }

  if (isNoLayout) {
    return <div className="h-full w-full">{children}</div>;
  }

  return (
    <div className={cn("flex h-screen w-full overflow-hidden bg-background", isAdmin ? "admin-theme" : "")}>
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto bg-slate-50">
          <div className="h-full p-6 md:p-8">
            <div className="mx-auto max-w-7xl h-full">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
