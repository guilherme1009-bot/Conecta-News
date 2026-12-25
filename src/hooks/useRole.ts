import { useAuth } from './useAuth';
import type { UserRole } from '@/types';

export function useRole() {
  const { role } = useAuth();
  const hasRole = (required: UserRole): boolean => {
    if (!role) return false;
    const hierarchy: Record<UserRole, number> = {
      journalist: 1,
      editor: 2,
      chief_editor: 3,
      admin: 4,
    };
    return hierarchy[role] >= hierarchy[required];
  };
  return { role, hasRole };
}
