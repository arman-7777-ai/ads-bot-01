/**
 * METAOS Core Domain Interfaces & Type Definitions
 */

export type PlatformCategory = 'ADVERTISING' | 'ECOMMERCE' | 'ANALYTICS' | 'MESSAGING' | 'ATTRIBUTION';

export type UserRole = 'OWNER' | 'ADMIN' | 'SENIOR_MEDIA_BUYER' | 'JUNIOR_MEDIA_BUYER' | 'AUDITOR' | 'SERVICE_BOT';

export interface ITenantContext {
  tenantId: string; // Organization ID from Clerk
  userId: string;
  userRole: UserRole;
  correlationId: string; // OpenTelemetry trace propagation ID
}

export interface IBaseEntity {
  id: string;
  tenantId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IPaginationOptions {
  page?: number;
  limit?: number;
  cursor?: string;
}

export interface IPaginatedResult<T> {
  data: T[];
  totalCount: number;
  hasNextPage: boolean;
  nextCursor?: string;
}
