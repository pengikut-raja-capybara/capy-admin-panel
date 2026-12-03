import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { DataLimit } from '@/config/themeConfig';
import type { ActivityLogRecord } from '@/features/activityLogs/activityLogsTypes';

const INITIAL_LOGS: ActivityLogRecord[] = [
  {
    id: 'LOG-001',
    user: 'Andi Wijaya',
    email: 'andi.wijaya@example.com',
    module: 'Products',
    action: 'UPDATE',
    description: 'Memperbarui harga dan stok produk ProBook Ultra 14" (ELC-LP-001).',
    ipAddress: '192.168.1.24',
    createdAt: '2026-12-02T14:20:00Z',
  },
  {
    id: 'LOG-002',
    user: 'Siti Rahmawati',
    email: 'siti.rahma@example.com',
    module: 'Users',
    action: 'CREATE',
    description: 'Menambahkan akun pengguna baru Dewi Lestari (staff).',
    ipAddress: '192.168.1.31',
    createdAt: '2026-12-02T12:45:00Z',
  },
  {
    id: 'LOG-003',
    user: 'Dewi Lestari',
    email: 'dewi.lestari@example.com',
    module: 'Products',
    action: 'EXPORT',
    description: 'Mengekspor katalog produk ke file Excel (.xlsx).',
    ipAddress: '192.168.1.18',
    createdAt: '2026-12-02T09:15:00Z',
  },
  {
    id: 'LOG-004',
    user: 'Andi Wijaya',
    email: 'andi.wijaya@example.com',
    module: 'Users',
    action: 'STATUS_CHANGE',
    description: 'Menonaktifkan akun Budi Santoso (USR-003).',
    ipAddress: '192.168.1.24',
    createdAt: '2026-12-01T16:10:00Z',
  },
  {
    id: 'LOG-005',
    user: 'Administrator',
    email: 'admin@example.com',
    module: 'Auth',
    action: 'LOGIN',
    description: 'Berhasil masuk ke panel admin.',
    ipAddress: '127.0.0.1',
    createdAt: '2026-12-01T08:05:00Z',
  },
];

interface ActivityLogsState {
  items: ActivityLogRecord[];
  isLoading: boolean;
}

const initialState: ActivityLogsState = {
  items: INITIAL_LOGS,
  isLoading: false,
};

export const fetchActivityLogs = createAsyncThunk(
  'activityLogs/fetch',
  async (limit: DataLimit, { getState }) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const state = getState() as { activityLogs: ActivityLogsState };
    const all = state.activityLogs.items;
    return limit === 'ALL' ? all : all.slice(0, limit);
  },
);

const activityLogsSlice = createSlice({
  name: 'activityLogs',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchActivityLogs.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchActivityLogs.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchActivityLogs.rejected, (state) => {
        state.isLoading = false;
      });
  },
});

export default activityLogsSlice.reducer;
