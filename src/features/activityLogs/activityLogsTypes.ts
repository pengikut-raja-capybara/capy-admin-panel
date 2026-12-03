export type ActivityModule = 'Auth' | 'Users' | 'Products';
export type ActivityAction =
  | 'LOGIN'
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'IMPORT'
  | 'EXPORT'
  | 'STATUS_CHANGE';

export interface ActivityLogRecord {
  id: string;
  user: string;
  email: string;
  module: ActivityModule;
  action: ActivityAction;
  description: string;
  ipAddress: string;
  createdAt: string;
}
