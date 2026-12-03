import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { DataLimit } from '@/config/themeConfig';
import type { ProductFormPayload, ProductRecord } from '@/features/products/productsTypes';

const INITIAL_PRODUCTS: ProductRecord[] = [
  {
    id: 'PRD-001',
    sku: 'ELC-LP-001',
    name: 'ProBook Ultra 14"',
    category: 'Electronics',
    brand: 'TechCore',
    price: 14500000,
    stock: 24,
    unit: 'pcs',
    weight: 1350,
    supplier: 'PT Nusantara Digital',
    isActive: 'Y',
    description: 'Laptop bisnis ringan dengan layar IPS anti-glare dan baterai 12 jam.',
    createdAt: '2026-10-15T09:00:00Z',
    updatedAt: '2026-11-20T14:30:00Z',
  },
  {
    id: 'PRD-002',
    sku: 'ACC-KB-014',
    name: 'Mechanical Keyboard TKL',
    category: 'Accessories',
    brand: 'KeyCraft',
    price: 950000,
    stock: 68,
    unit: 'pcs',
    weight: 820,
    supplier: 'CV Jaya Periferal',
    isActive: 'Y',
    description: 'Keyboard mekanikal hot-swappable dengan konektivitas wireless dual-mode.',
    createdAt: '2026-11-02T11:20:00Z',
    updatedAt: '2026-11-29T16:10:00Z',
  },
  {
    id: 'PRD-003',
    sku: 'OFC-CH-008',
    name: 'Ergonomic Mesh Chair',
    category: 'Furniture',
    brand: 'ComfortWork',
    price: 2750000,
    stock: 12,
    unit: 'unit',
    weight: 14500,
    supplier: 'PT Graha Interior',
    isActive: 'N',
    description: 'Kursi kerja ergonomis dengan lumbar support adjustable.',
    createdAt: '2026-11-18T08:45:00Z',
    updatedAt: '2026-12-01T10:05:00Z',
  },
  {
    id: 'PRD-004',
    sku: 'ELC-MN-019',
    name: 'UltraWide Monitor 29"',
    category: 'Electronics',
    brand: 'ViewPro',
    price: 3850000,
    stock: 19,
    unit: 'unit',
    weight: 4200,
    supplier: 'PT Sinar Tech',
    isActive: 'Y',
    description: 'Monitor IPS 29 inci rasio 21:9 dengan dukungan USB-C display.',
    createdAt: '2026-10-20T09:15:00Z',
    updatedAt: '2026-11-25T11:40:00Z',
  },
  {
    id: 'PRD-005',
    sku: 'ACC-MS-022',
    name: 'Silent Wireless Mouse Pro',
    category: 'Accessories',
    brand: 'KeyCraft',
    price: 420000,
    stock: 94,
    unit: 'pcs',
    weight: 110,
    supplier: 'CV Jaya Periferal',
    isActive: 'Y',
    description: 'Mouse nirkabel ergonomis dengan sensor presisi 4000 DPI.',
    createdAt: '2026-10-24T10:00:00Z',
    updatedAt: '2026-11-28T09:30:00Z',
  },
  {
    id: 'PRD-006',
    sku: 'OFC-DK-003',
    name: 'Standing Desk Motorized 140cm',
    category: 'Furniture',
    brand: 'ComfortWork',
    price: 5400000,
    stock: 9,
    unit: 'unit',
    weight: 28000,
    supplier: 'PT Graha Interior',
    isActive: 'Y',
    description: 'Meja kerja elektrik dengan 3 memori ketinggian dan motor senyap.',
    createdAt: '2026-10-29T13:10:00Z',
    updatedAt: '2026-11-30T15:20:00Z',
  },
  {
    id: 'PRD-007',
    sku: 'ELC-WC-011',
    name: '4K Conference Webcam',
    category: 'Electronics',
    brand: 'TechCore',
    price: 1650000,
    stock: 31,
    unit: 'pcs',
    weight: 240,
    supplier: 'PT Nusantara Digital',
    isActive: 'Y',
    description: 'Webcam 4K dengan auto-framing dan mikrofon dual noise-canceling.',
    createdAt: '2026-11-01T08:30:00Z',
    updatedAt: '2026-11-29T12:15:00Z',
  },
  {
    id: 'PRD-008',
    sku: 'ACC-HB-007',
    name: 'USB-C 9-in-1 Docking Hub',
    category: 'Accessories',
    brand: 'LinkWave',
    price: 780000,
    stock: 52,
    unit: 'pcs',
    weight: 165,
    supplier: 'PT Sinar Tech',
    isActive: 'Y',
    description: 'Hub aluminium dengan HDMI 4K, Gigabit LAN, SD Card, dan PD 100W.',
    createdAt: '2026-11-04T14:20:00Z',
    updatedAt: '2026-11-27T17:00:00Z',
  },
  {
    id: 'PRD-009',
    sku: 'ELC-HD-015',
    name: 'ANC Studio Headset',
    category: 'Electronics',
    brand: 'SoundPeak',
    price: 2150000,
    stock: 27,
    unit: 'pcs',
    weight: 310,
    supplier: 'PT Nusantara Digital',
    isActive: 'Y',
    description: 'Headset peredam bising aktif untuk meeting dan fokus kerja.',
    createdAt: '2026-11-07T09:45:00Z',
    updatedAt: '2026-12-01T11:10:00Z',
  },
  {
    id: 'PRD-010',
    sku: 'ACC-ST-004',
    name: 'Aluminum Laptop Stand',
    category: 'Accessories',
    brand: 'LinkWave',
    price: 360000,
    stock: 76,
    unit: 'pcs',
    weight: 680,
    supplier: 'CV Jaya Periferal',
    isActive: 'Y',
    description: 'Penyangga laptop lipat berbahan aluminium kokoh dan anti-slip.',
    createdAt: '2026-11-10T10:15:00Z',
    updatedAt: '2026-11-30T10:00:00Z',
  },
  {
    id: 'PRD-011',
    sku: 'STN-NT-031',
    name: 'Executive Hardcover Notebook Set',
    category: 'Stationery',
    brand: 'PaperLine',
    price: 185000,
    stock: 140,
    unit: 'set',
    weight: 450,
    supplier: 'CV Pustaka Karya',
    isActive: 'Y',
    description: 'Set buku catatan kulit sintetis A5 dengan pulpen metalik.',
    createdAt: '2026-11-12T11:00:00Z',
    updatedAt: '2026-11-26T16:45:00Z',
  },
  {
    id: 'PRD-012',
    sku: 'OFC-LM-009',
    name: 'LED Monitor Light Bar',
    category: 'Furniture',
    brand: 'BrightDesk',
    price: 590000,
    stock: 41,
    unit: 'pcs',
    weight: 520,
    supplier: 'PT Graha Interior',
    isActive: 'Y',
    description: 'Lampu meja jepit monitor bebas silau dengan kontrol suhu warna.',
    createdAt: '2026-11-15T13:30:00Z',
    updatedAt: '2026-12-01T08:50:00Z',
  },
  {
    id: 'PRD-013',
    sku: 'ELC-RT-005',
    name: 'Mesh Wi-Fi 6 Office Router',
    category: 'Electronics',
    brand: 'LinkWave',
    price: 2450000,
    stock: 16,
    unit: 'unit',
    weight: 920,
    supplier: 'PT Sinar Tech',
    isActive: 'Y',
    description: 'Router dual-band Wi-Fi 6 untuk jangkauan kantor hingga 250 m2.',
    createdAt: '2026-11-19T15:00:00Z',
    updatedAt: '2026-12-02T09:15:00Z',
  },
  {
    id: 'PRD-014',
    sku: 'STN-PR-012',
    name: 'Thermal Label Paper Box',
    category: 'Stationery',
    brand: 'PaperLine',
    price: 240000,
    stock: 85,
    unit: 'box',
    weight: 1200,
    supplier: 'CV Pustaka Karya',
    isActive: 'N',
    description: 'Kertas stiker thermal 100x150mm isi 10 roll untuk label pengiriman.',
    createdAt: '2026-11-22T09:40:00Z',
    updatedAt: '2026-12-02T14:00:00Z',
  },
];

interface ProductsState {
  items: ProductRecord[];
  isLoading: boolean;
}

const initialState: ProductsState = {
  items: INITIAL_PRODUCTS,
  isLoading: false,
};

export const fetchProducts = createAsyncThunk(
  'products/fetch',
  async (limit: DataLimit, { getState }) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const state = getState() as { products: ProductsState };
    const all = state.products.items;
    return limit === 'ALL' ? all : all.slice(0, limit);
  },
);

export const saveProduct = createAsyncThunk(
  'products/save',
  async (payload: ProductFormPayload): Promise<ProductRecord> => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const now = new Date().toISOString();
    return {
      ...payload,
      id: payload.id ?? `PRD-${String(Math.floor(100 + Math.random() * 900))}`,
      createdAt: now,
      updatedAt: now,
    };
  },
);

export const deleteProduct = createAsyncThunk('products/delete', async (id: string) => {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return id;
});

export const toggleProductStatus = createAsyncThunk(
  'products/toggleStatus',
  async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return id;
  },
);

export const importProducts = createAsyncThunk(
  'products/import',
  async (payloads: ProductFormPayload[]): Promise<ProductRecord[]> => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const now = new Date().toISOString();
    return payloads.map((p, idx) => ({
      ...p,
      id: `PRD-${String(Math.floor(100 + Math.random() * 900) + idx)}`,
      createdAt: now,
      updatedAt: now,
    }));
  },
);

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(saveProduct.fulfilled, (state, action) => {
        const idx = state.items.findIndex((p) => p.id === action.payload.id);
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
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.items = state.items.filter((p) => p.id !== action.payload);
      })
      .addCase(toggleProductStatus.fulfilled, (state, action) => {
        const product = state.items.find((p) => p.id === action.payload);
        if (product) {
          product.isActive = product.isActive === 'Y' ? 'N' : 'Y';
          product.updatedAt = new Date().toISOString();
        }
      })
      .addCase(importProducts.fulfilled, (state, action) => {
        state.items.unshift(...action.payload);
      });
  },
});

export default productsSlice.reducer;
