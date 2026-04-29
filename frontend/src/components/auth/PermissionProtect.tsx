'use client';

import { useAuthStore } from '@/store/useAuthStore';
import { ReactNode, useEffect, useState } from 'react';

interface PermissionProtectProps {
  children: ReactNode;
  allowedPermissions?: string[];
  fallback?: ReactNode;
}

export function PermissionProtect({ children, allowedPermissions = [], fallback = null }: PermissionProtectProps) {
  const [mounted, setMounted] = useState(false);
  const { user, hasPermission } = useAuthStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null; // Prevent hydration mismatch

  if (!user) return fallback;
  
  if (allowedPermissions.length > 0) {
    const hasAccess = allowedPermissions.some(p => hasPermission(p));
    if (!hasAccess) return fallback;
  }

  return <>{children}</>;
}
