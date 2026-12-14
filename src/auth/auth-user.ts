import { UserRole } from '../generated/prisma/client';

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}
