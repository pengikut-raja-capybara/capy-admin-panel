import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { DataLimit } from '@/config/themeConfig';
import type { UserFormPayload, UserRecord } from '@/features/users/usersTypes';

const INITIAL_USERS: UserRecord[] = [
  {
    id: 'USR-001',
    name: 'Andi Wijaya',
    email: 'andi.wijaya@example.com',
    role: 'admin',
    isActive: 'Y',
    createdAt: '2026-11-01T08:30:00Z',
  },
  {
    id: 'USR-002',
    name: 'Siti Rahmawati',
    email: 'siti.rahma@example.com',
    role: 'manager',
    isActive: 'Y',
    createdAt: '2026-11-10T10:15:00Z',
  },
  {
    id: 'USR-003',
    name: 'Budi Santoso',
    email: 'budi.santoso@example.com',
    role: 'staff',
    isActive: 'N',
    createdAt: '2026-11-22T14:45:00Z',
  },
  {
    id: 'USR-004',
    name: 'Dewi Lestari',
    email: 'dewi.lestari@example.com',
    role: 'staff',
    isActive: 'Y',
    createdAt: '2026-11-28T09:00:00Z',
  },
];

interface UsersState {
  items: UserRecord[];
  isLoading: boolean;
}

const initialState: UsersState = {
  items: INITIAL_USERS,
  isLoading: false,
};

export const fetchUsers = createAsyncThunk(
  'users/fetch',
  async (limit: DataLimit, { getState }) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const state = getState() as { users: UsersState };
    const all = state.users.items;
    return limit === 'ALL' ? all : all.slice(0, limit);
  },
);

export const saveUser = createAsyncThunk(
  'users/save',
  async (payload: UserFormPayload): Promise<UserRecord> => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    if (payload.id) {
      return {
        id: payload.id,
        name: payload.name,
        email: payload.email,
        role: payload.role,
        isActive: payload.isActive,
        createdAt: new Date().toISOString(),
      };
    }
    return {
      id: `USR-${String(Math.floor(100 + Math.random() * 900))}`,
      name: payload.name,
      email: payload.email,
      role: payload.role,
      isActive: payload.isActive,
      createdAt: new Date().toISOString(),
    };
  },
);

export const deleteUser = createAsyncThunk('users/delete', async (id: string) => {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return id;
});

export const toggleUserStatus = createAsyncThunk(
  'users/toggleStatus',
  async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return id;
  },
);

export const importUsers = createAsyncThunk(
  'users/import',
  async (payloads: UserFormPayload[]): Promise<UserRecord[]> => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const now = new Date().toISOString();
    return payloads.map((p, idx) => ({
      id: `USR-${String(Math.floor(100 + Math.random() * 900) + idx)}`,
      name: p.name,
      email: p.email,
      role: p.role,
      isActive: p.isActive,
      createdAt: now,
    }));
  },
);

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchUsers.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchUsers.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(saveUser.fulfilled, (state, action) => {
        const idx = state.items.findIndex((u) => u.id === action.payload.id);
        if (idx >= 0) {
          state.items[idx] = { ...state.items[idx], ...action.payload };
        } else {
          state.items.unshift(action.payload);
        }
      })
      .addCase(deleteUser.fulfilled, (state, action) => {
        state.items = state.items.filter((u) => u.id !== action.payload);
      })
      .addCase(toggleUserStatus.fulfilled, (state, action) => {
        const user = state.items.find((u) => u.id === action.payload);
        if (user) {
          user.isActive = user.isActive === 'Y' ? 'N' : 'Y';
        }
      })
      .addCase(importUsers.fulfilled, (state, action) => {
        state.items.unshift(...action.payload);
      });
  },
});

export default usersSlice.reducer;
