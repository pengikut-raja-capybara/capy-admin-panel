import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { DataLimit } from '@/config/themeConfig';
import type {
  TargetFormPayload,
  TargetRecord,
} from '@/features/targets/targetsTypes';

const INITIAL_TARGETS: TargetRecord[] = [
  {
    id: 'TGT-001',
    month: 7,
    year: 2026,
    targetAmount: 90_000_000,
    notes: 'Target awal kuartal 3',
    isActive: 'Y',
    createdAt: '2026-06-25T09:00:00Z',
    updatedAt: '2026-06-25T09:00:00Z',
  },
  {
    id: 'TGT-002',
    month: 8,
    year: 2026,
    targetAmount: 100_000_000,
    notes: 'Target kampanye kemerdekaan',
    isActive: 'Y',
    createdAt: '2026-07-26T09:00:00Z',
    updatedAt: '2026-07-26T09:00:00Z',
  },
  {
    id: 'TGT-003',
    month: 9,
    year: 2026,
    targetAmount: 110_000_000,
    notes: 'Target penutupan kuartal 3',
    isActive: 'Y',
    createdAt: '2026-08-26T09:00:00Z',
    updatedAt: '2026-08-26T09:00:00Z',
  },
  {
    id: 'TGT-004',
    month: 10,
    year: 2026,
    targetAmount: 115_000_000,
    notes: 'Target pembukaan kuartal 4',
    isActive: 'Y',
    createdAt: '2026-09-26T09:00:00Z',
    updatedAt: '2026-09-26T09:00:00Z',
  },
  {
    id: 'TGT-005',
    month: 11,
    year: 2026,
    targetAmount: 125_000_000,
    notes: 'Target promo akhir tahun tahap 1',
    isActive: 'Y',
    createdAt: '2026-10-26T09:00:00Z',
    updatedAt: '2026-10-26T09:00:00Z',
  },
  {
    id: 'TGT-006',
    month: 12,
    year: 2026,
    targetAmount: 140_000_000,
    notes: 'Target puncak akhir tahun',
    isActive: 'Y',
    createdAt: '2026-11-26T09:00:00Z',
    updatedAt: '2026-11-26T09:00:00Z',
  },
];

interface TargetsState {
  items: TargetRecord[];
  isLoading: boolean;
}

const initialState: TargetsState = {
  items: INITIAL_TARGETS,
  isLoading: false,
};

export const fetchTargets = createAsyncThunk(
  'targets/fetch',
  async (limit: DataLimit, { getState }) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const state = getState() as { targets: TargetsState };
    const all = state.targets.items;
    return limit === 'ALL' ? all : all.slice(0, limit);
  },
);

export const saveTarget = createAsyncThunk(
  'targets/save',
  async (payload: TargetFormPayload): Promise<TargetRecord> => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const now = new Date().toISOString();
    return {
      ...payload,
      id: payload.id ?? `TGT-${String(Math.floor(100 + Math.random() * 900))}`,
      createdAt: now,
      updatedAt: now,
    };
  },
);

export const deleteTarget = createAsyncThunk(
  'targets/delete',
  async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return id;
  },
);

export const toggleTargetStatus = createAsyncThunk(
  'targets/toggleStatus',
  async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return id;
  },
);

const targetsSlice = createSlice({
  name: 'targets',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchTargets.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchTargets.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchTargets.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(saveTarget.fulfilled, (state, action) => {
        const idx = state.items.findIndex((t) => t.id === action.payload.id);
        if (idx >= 0) {
          state.items[idx] = {
            ...state.items[idx],
            ...action.payload,
            createdAt: state.items[idx].createdAt,
          };
        } else {
          state.items.unshift(action.payload);
        }
      })
      .addCase(deleteTarget.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t.id !== action.payload);
      })
      .addCase(toggleTargetStatus.fulfilled, (state, action) => {
        const target = state.items.find((t) => t.id === action.payload);
        if (target) {
          target.isActive = target.isActive === 'Y' ? 'N' : 'Y';
          target.updatedAt = new Date().toISOString();
        }
      });
  },
});

export default targetsSlice.reducer;
