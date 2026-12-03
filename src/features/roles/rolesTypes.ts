export type RoleModuleKey =
  | 'dashboard'
  | 'users'
  | 'products'
  | 'sales'
  | 'targets'
  | 'activityLogs'
  | 'reports'
  | 'roles'
  | 'settings';

export type PermissionAction =
  | 'view'
  | 'create'
  | 'edit'
  | 'delete'
  | 'void'
  | 'advanceStatus'
  | 'export'
  | 'import';

export const ALL_PERMISSION_ACTIONS: readonly PermissionAction[] = [
  'view',
  'create',
  'edit',
  'delete',
  'void',
  'advanceStatus',
  'export',
  'import',
] as const;

export interface RoleModuleDefinition {
  key: RoleModuleKey;
  labelKey: string;
  supportedActions: readonly PermissionAction[];
}

export const ROLE_MODULES: readonly RoleModuleDefinition[] = [
  {
    key: 'dashboard',
    labelKey: 'nav.dashboard',
    supportedActions: ['view'],
  },
  {
    key: 'users',
    labelKey: 'nav.users',
    supportedActions: ['view', 'create', 'edit', 'delete', 'export', 'import'],
  },
  {
    key: 'products',
    labelKey: 'nav.products',
    supportedActions: ['view', 'create', 'edit', 'delete', 'export', 'import'],
  },
  {
    key: 'sales',
    labelKey: 'nav.sales',
    supportedActions: ['view', 'create', 'void', 'advanceStatus', 'export', 'import'],
  },
  {
    key: 'targets',
    labelKey: 'nav.targets',
    supportedActions: ['view', 'create', 'edit', 'delete', 'export'],
  },
  {
    key: 'activityLogs',
    labelKey: 'nav.activityLogs',
    supportedActions: ['view', 'export'],
  },
  {
    key: 'reports',
    labelKey: 'nav.reports',
    supportedActions: ['view', 'export'],
  },
  {
    key: 'roles',
    labelKey: 'nav.roles',
    supportedActions: ['view', 'create', 'edit', 'delete'],
  },
  {
    key: 'settings',
    labelKey: 'nav.settings',
    supportedActions: ['view', 'edit'],
  },
] as const;

export type RolePermissionsMap = Record<RoleModuleKey, PermissionAction[]>;

export interface RoleRecord {
  id: string;
  name: string;
  description: string;
  usersCount: number;
  permissions: RolePermissionsMap;
  isActive: 'Y' | 'N';
  createdAt: string;
  updatedAt: string;
}

export type RoleFormPayload = Omit<
  RoleRecord,
  'id' | 'usersCount' | 'createdAt' | 'updatedAt'
> & {
  id?: string;
};
