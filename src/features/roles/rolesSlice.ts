import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { DataLimit } from '@/config/themeConfig';
import {
  ROLE_MODULES,
  type RoleFormPayload,
  type RolePermissionsMap,
  type RoleRecord,
} from '@/features/roles/rolesTypes';

export function createEmptyPermissions(): RolePermissionsMap {
  return ROLE_MODULES.reduce((acc, mod) => {
    acc[mod.key] = [];
    return acc;
  }, {} as RolePermissionsMap);
}

const INITIAL_ROLES: RoleRecord[] = [
  {
    id: 'ROL-001',
    name: 'Admin',
    description: 'Akses penuh seluruh modul dan konfigurasi sistem',
    usersCount: 2,
    permissions: {
      dashboard: ['view'],
      users: ['view', 'create', 'edit', 'delete', 'export', 'import'],
      products: ['view', 'create', 'edit', 'delete', 'export', 'import'],
      sales: ['view', 'create', 'void', 'advanceStatus', 'export', 'import'],
      targets: ['view', 'create', 'edit', 'delete', 'export'],
      activityLogs: ['view', 'export'],
      reports: ['view', 'export'],
      roles: ['view', 'create', 'edit', 'delete'],
      settings: ['view', 'edit'],
    },
    isActive: 'Y',
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-12-01T09:15:00Z',
  },
  {
    id: 'ROL-002',
    name: 'Manager',
    description: 'Mengelola operasional produk, penjualan, dan laporan analitik',
    usersCount: 4,
    permissions: {
      dashboard: ['view'],
      users: ['view', 'export'],
      products: ['view', 'create', 'edit', 'export', 'import'],
      sales: ['view', 'create', 'void', 'advanceStatus', 'export'],
      targets: ['view', 'create', 'edit', 'export'],
      activityLogs: ['view'],
      reports: ['view', 'export'],
      roles: ['view'],
      settings: ['view'],
    },
    isActive: 'Y',
    createdAt: '2026-01-15T10:30:00Z',
    updatedAt: '2026-11-28T14:20:00Z',
  },
  {
    id: 'ROL-003',
    name: 'Staff',
    description: 'Akses operasional harian untuk melihat katalog dan input penjualan',
    usersCount: 8,
    permissions: {
      dashboard: ['view'],
      users: [],
      products: ['view'],
      sales: ['view', 'create', 'advanceStatus'],
      targets: ['view'],
      activityLogs: [],
      reports: ['view'],
      roles: [],
      settings: [],
    },
    isActive: 'Y',
    createdAt: '2026-02-01T09:00:00Z',
    updatedAt: '2026-11-20T11:45:00Z',
  },
];

interface RolesState {
  items: RoleRecord[];
  isLoading: boolean;
}

const initialState: RolesState = {
  items: INITIAL_ROLES,
  isLoading: false,
};

export const fetchRoles = createAsyncThunk(
  'roles/fetch',
  async (limit: DataLimit, { getState }) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const state = getState() as { roles: RolesState };
    const all = state.roles.items;
    return limit === 'ALL' ? all : all.slice(0, limit);
  },
);

export const saveRole = createAsyncThunk(
  'roles/save',
  async (payload: RoleFormPayload): Promise<RoleRecord> => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const now = new Date().toISOString();
    return {
      ...payload,
      id: payload.id ?? `ROL-${String(Math.floor(100 + Math.random() * 900))}`,
      usersCount: 0,
      createdAt: now,
      updatedAt: now,
    };
  },
);

export const deleteRole = createAsyncThunk('roles/delete', async (id: string) => {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return id;
});

export const toggleRoleStatus = createAsyncThunk(
  'roles/toggleStatus',
  async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return id;
  },
);

export function countActivePermissions(permissions: RolePermissionsMap): number {
  return Object.values(permissions).reduce((sum, list) => sum + list.length, 0);
}

const rolesSlice = createSlice({
  name: 'roles',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchRoles.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchRoles.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchRoles.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(saveRole.fulfilled, (state, action) => {
        const idx = state.items.findIndex((r) => r.id === action.payload.id);
        if (idx >= 0) {
          state.items[idx] = {
            ...state.items[idx],
            ...action.payload,
            usersCount: state.items[idx].usersCount,
            createdAt: state.items[idx].createdAt,
          };
        } else {
          state.items.unshift(action.payload);
        }
      })
      .addCase(deleteRole.fulfilled, (state, action) => {
        state.items = state.items.filter((r) => r.id !== action.payload);
      })
      .addCase(toggleRoleStatus.fulfilled, (state, action) => {
        const role = state.items.find((r) => r.id === action.payload);
        if (role) {
          role.isActive = role.isActive === 'Y' ? 'N' : 'Y';
          role.updatedAt = new Date().toISOString();
        }
      });
  },
});

export default rolesSlice.reducer;
