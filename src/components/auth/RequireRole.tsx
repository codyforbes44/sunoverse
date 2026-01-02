import React from 'react';
import { useUserRole, AppRole } from '@/hooks/useUserRole';
import { Loader2 } from 'lucide-react';

interface RequireRoleProps {
  role: AppRole;
  children: React.ReactNode;
  fallback?: React.ReactNode;
  showLoader?: boolean;
}

export const RequireRole: React.FC<RequireRoleProps> = ({
  role,
  children,
  fallback = null,
  showLoader = false,
}) => {
  const { hasRole, isLoading } = useUserRole();

  if (isLoading && showLoader) {
    return (
      <div className="flex items-center justify-center p-4">
        <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (isLoading) {
    return null;
  }

  if (!hasRole(role)) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
};

export default RequireRole;
