export type UserRole = 'ADMIN' | 'STAFF' | 'CUSTOMER';

export interface ApiResponse<T> {
  data: T;
  meta?: { total: number; page: number; limit: number; totalPages: number };
}
