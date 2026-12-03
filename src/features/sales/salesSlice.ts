import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import type { DataLimit } from '@/config/themeConfig';
import {
  SALE_ORDER_FLOW,
  type SaleFormPayload,
  type SaleOrderStatus,
  type SaleRecord,
  type SaleTimelineEntry,
} from '@/features/sales/salesTypes';

const DEFAULT_STAGE_META: Record<
  SaleOrderStatus,
  { actor: string; note: string }
> = {
  created: {
    actor: 'Sistem Penjualan',
    note: 'Pesanan berhasil dibuat dan menunggu verifikasi pembayaran.',
  },
  processing: {
    actor: 'Tim Gudang',
    note: 'Pembayaran terverifikasi. Barang sedang disiapkan dan dikemas.',
  },
  shipping: {
    actor: 'Kurir Ekspedisi',
    note: 'Paket telah diserahkan ke kurir dan sedang dalam perjalanan.',
  },
  delivered: {
    actor: 'Penerima',
    note: 'Paket telah terkirim ke alamat tujuan pelanggan.',
  },
  completed: {
    actor: 'Administrator',
    note: 'Pesanan selesai, faktur ditutup dan arsip transaksi lengkap.',
  },
};

const INITIAL_SALES: SaleRecord[] = [
  {
    id: 'SLS-001',
    invoiceNo: 'INV-202612-001',
    saleDate: '2026-12-01',
    customerName: 'PT Maju Bersama',
    customerEmail: 'procurement@majubersama.example',
    paymentMethod: 'Transfer',
    items: [
      {
        id: 'IT-1',
        productId: 'PRD-001',
        productName: 'ProBook Ultra 14"',
        qty: 2,
        unitPrice: 14500000,
      },
      {
        id: 'IT-2',
        productId: 'PRD-002',
        productName: 'Mechanical Keyboard TKL',
        qty: 2,
        unitPrice: 950000,
      },
    ],
    totalAmount: 30900000,
    notes: 'Pengiriman prioritas ke kantor pusat Jakarta.',
    isActive: 'Y',
    orderStatus: 'completed',
    timeline: [
      {
        status: 'created',
        timestamp: '2026-12-01T08:15:00Z',
        actor: 'Sistem Penjualan',
        note: 'Faktur INV-202612-001 dibuat melalui portal admin.',
      },
      {
        status: 'processing',
        timestamp: '2026-12-01T09:10:00Z',
        actor: 'Tim Gudang',
        note: 'Transfer bank terkonfirmasi. Unit laptop dan keyboard dikemas.',
      },
      {
        status: 'shipping',
        timestamp: '2026-12-01T11:45:00Z',
        actor: 'Kurir JNE Trucking',
        note: 'Resi JNE-88291044 dikirim dari gudang Jakarta.',
      },
      {
        status: 'delivered',
        timestamp: '2026-12-01T16:20:00Z',
        actor: 'Resepsionis PT Maju Bersama',
        note: 'Paket terkirim lengkap dalam kondisi segel utuh.',
      },
      {
        status: 'completed',
        timestamp: '2026-12-01T17:00:00Z',
        actor: 'Administrator',
        note: 'Serah terima tervalidasi dan transaksi dinyatakan selesai.',
      },
    ],
    createdAt: '2026-12-01T08:15:00Z',
    updatedAt: '2026-12-01T17:00:00Z',
  },
  {
    id: 'SLS-002',
    invoiceNo: 'INV-202612-002',
    saleDate: '2026-12-01',
    customerName: 'PT Nusantara Digital',
    customerEmail: 'ops@nusantaradigital.example',
    paymentMethod: 'Card',
    items: [
      {
        id: 'IT-201',
        productId: 'PRD-001',
        productName: 'ProBook Ultra 14"',
        qty: 1,
        unitPrice: 14500000,
      },
      {
        id: 'IT-202',
        productId: 'PRD-003',
        productName: 'Ergonomic Mesh Chair',
        qty: 2,
        unitPrice: 2750000,
      },
    ],
    totalAmount: 20000000,
    notes: 'Pembelian perlengkapan ruang kerja divisi produk.',
    isActive: 'Y',
    orderStatus: 'delivered',
    timeline: [
      {
        status: 'created',
        timestamp: '2026-12-01T10:00:00Z',
        actor: 'Sistem Penjualan',
        note: 'Pembayaran kartu korporat terotorisasi.',
      },
      {
        status: 'processing',
        timestamp: '2026-12-01T11:30:00Z',
        actor: 'Tim Gudang',
        note: 'Semua unit selesai dicek dan dipacking kayu.',
      },
      {
        status: 'shipping',
        timestamp: '2026-12-01T14:15:00Z',
        actor: 'Kurir Internal',
        note: 'Armada berangkat menuju kawasan Sudirman.',
      },
      {
        status: 'delivered',
        timestamp: '2026-12-02T09:30:00Z',
        actor: 'Penerima',
        note: 'Barang sudah terkirim di lobi gedung.',
      },
    ],
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-02T09:30:00Z',
  },
  {
    id: 'SLS-003',
    invoiceNo: 'INV-202612-003',
    saleDate: '2026-12-02',
    customerName: 'CV Sinar Abadi',
    customerEmail: 'purchasing@sinarabadi.example',
    paymentMethod: 'Transfer',
    items: [
      {
        id: 'IT-301',
        productId: 'PRD-003',
        productName: 'Ergonomic Mesh Chair',
        qty: 6,
        unitPrice: 2750000,
      },
    ],
    totalAmount: 16500000,
    notes: 'Pengadaan kursi ruang rapat lantai 3.',
    isActive: 'Y',
    orderStatus: 'shipping',
    timeline: [
      {
        status: 'created',
        timestamp: '2026-12-02T08:45:00Z',
        actor: 'Sistem Penjualan',
        note: 'Faktur dibuat berdasarkan PO-SA-2026-12.',
      },
      {
        status: 'processing',
        timestamp: '2026-12-02T10:20:00Z',
        actor: 'Tim Gudang',
        note: '6 unit kursi dikemas dengan pelindung busa.',
      },
      {
        status: 'shipping',
        timestamp: '2026-12-02T15:10:00Z',
        actor: 'Kurir Ekspedisi',
        note: 'Sedang dalam perjalanan ke Bekasi.',
      },
    ],
    createdAt: '2026-12-02T08:45:00Z',
    updatedAt: '2026-12-02T15:10:00Z',
  },
  {
    id: 'SLS-004',
    invoiceNo: 'INV-202612-004',
    saleDate: '2026-12-02',
    customerName: 'Dian Kusuma',
    customerEmail: 'dian.kusuma@example.com',
    paymentMethod: 'QRIS',
    items: [
      {
        id: 'IT-401',
        productId: 'PRD-002',
        productName: 'Mechanical Keyboard TKL',
        qty: 3,
        unitPrice: 950000,
      },
    ],
    totalAmount: 2850000,
    notes: 'Pembayaran instan QRIS terkonfirmasi.',
    isActive: 'Y',
    orderStatus: 'completed',
    timeline: [
      {
        status: 'created',
        timestamp: '2026-12-02T11:05:00Z',
        actor: 'Sistem Penjualan',
        note: 'Pesanan QRIS berhasil dibuat.',
      },
      {
        status: 'processing',
        timestamp: '2026-12-02T11:40:00Z',
        actor: 'Tim Gudang',
        note: '3 unit keyboard dikemas.',
      },
      {
        status: 'shipping',
        timestamp: '2026-12-02T13:15:00Z',
        actor: 'Kurir Instan',
        note: 'Dikirim via kurir same-day.',
      },
      {
        status: 'delivered',
        timestamp: '2026-12-02T15:50:00Z',
        actor: 'Penerima',
        note: 'Paket terkirim langsung ke penerima.',
      },
      {
        status: 'completed',
        timestamp: '2026-12-02T16:10:00Z',
        actor: 'Administrator',
        note: 'Transaksi selesai.',
      },
    ],
    createdAt: '2026-12-02T11:05:00Z',
    updatedAt: '2026-12-02T16:10:00Z',
  },
  {
    id: 'SLS-005',
    invoiceNo: 'INV-202612-005',
    saleDate: '2026-12-02',
    customerName: 'Klinik Sehat Sentosa',
    customerEmail: 'admin@sehatsentosa.example',
    paymentMethod: 'Cash',
    items: [
      {
        id: 'IT-501',
        productId: 'PRD-001',
        productName: 'ProBook Ultra 14"',
        qty: 1,
        unitPrice: 14500000,
      },
    ],
    totalAmount: 14500000,
    notes: 'Unit diambil langsung di gerai setelah pengecekan.',
    isActive: 'Y',
    orderStatus: 'completed',
    timeline: [
      {
        status: 'created',
        timestamp: '2026-12-02T14:00:00Z',
        actor: 'Kasir',
        note: 'Pembayaran tunai diterima di kasir.',
      },
      {
        status: 'processing',
        timestamp: '2026-12-02T14:15:00Z',
        actor: 'Tim Gudang',
        note: 'Unit disiapkan beserta kartu garansi.',
      },
      {
        status: 'shipping',
        timestamp: '2026-12-02T14:25:00Z',
        actor: 'Gerai',
        note: 'Diserahkan di meja serah terima.',
      },
      {
        status: 'delivered',
        timestamp: '2026-12-02T14:30:00Z',
        actor: 'Penerima',
        note: 'Unit terkirim ke perwakilan klinik.',
      },
      {
        status: 'completed',
        timestamp: '2026-12-02T14:35:00Z',
        actor: 'Administrator',
        note: 'Serah terima selesai.',
      },
    ],
    createdAt: '2026-12-02T14:00:00Z',
    updatedAt: '2026-12-02T14:35:00Z',
  },
  {
    id: 'SLS-006',
    invoiceNo: 'INV-202612-006',
    saleDate: '2026-12-03',
    customerName: 'PT Graha Teknologi',
    customerEmail: 'it.procurement@grahatech.example',
    paymentMethod: 'Transfer',
    items: [
      {
        id: 'IT-601',
        productId: 'PRD-001',
        productName: 'ProBook Ultra 14"',
        qty: 2,
        unitPrice: 14500000,
      },
      {
        id: 'IT-602',
        productId: 'PRD-002',
        productName: 'Mechanical Keyboard TKL',
        qty: 4,
        unitPrice: 950000,
      },
    ],
    totalAmount: 32800000,
    notes: 'Order batch onboarding karyawan baru Desember.',
    isActive: 'Y',
    orderStatus: 'processing',
    timeline: [
      {
        status: 'created',
        timestamp: '2026-12-03T07:50:00Z',
        actor: 'Sistem Penjualan',
        note: 'Faktur INV-202612-006 dibuat.',
      },
      {
        status: 'processing',
        timestamp: '2026-12-03T08:40:00Z',
        actor: 'Tim Gudang',
        note: 'Unit sedang disiapkan dan diinstalasi standar.',
      },
    ],
    createdAt: '2026-12-03T07:50:00Z',
    updatedAt: '2026-12-03T08:40:00Z',
  },
  {
    id: 'SLS-007',
    invoiceNo: 'INV-202612-007',
    saleDate: '2026-12-03',
    customerName: 'Studio Desain Kreasi',
    customerEmail: 'halo@desainkreasi.example',
    paymentMethod: 'QRIS',
    items: [
      {
        id: 'IT-701',
        productId: 'PRD-003',
        productName: 'Ergonomic Mesh Chair',
        qty: 2,
        unitPrice: 2750000,
      },
      {
        id: 'IT-702',
        productId: 'PRD-002',
        productName: 'Mechanical Keyboard TKL',
        qty: 2,
        unitPrice: 950000,
      },
    ],
    totalAmount: 7400000,
    notes: 'Mohon dikirim setelah jam 13.00 WIB.',
    isActive: 'Y',
    orderStatus: 'created',
    timeline: [
      {
        status: 'created',
        timestamp: '2026-12-03T09:10:00Z',
        actor: 'Sistem Penjualan',
        note: 'Pesanan baru masuk dan menunggu antrian gudang.',
      },
    ],
    createdAt: '2026-12-03T09:10:00Z',
    updatedAt: '2026-12-03T09:10:00Z',
  },
  {
    id: 'SLS-008',
    invoiceNo: 'INV-202612-008',
    saleDate: '2026-12-03',
    customerName: 'Bima Sakti Putra',
    customerEmail: 'bima.sakti@example.com',
    paymentMethod: 'Card',
    items: [
      {
        id: 'IT-801',
        productId: 'PRD-002',
        productName: 'Mechanical Keyboard TKL',
        qty: 1,
        unitPrice: 950000,
      },
    ],
    totalAmount: 950000,
    notes: 'Salah pilih tipe switch, dibatalkan sebelum dikirim.',
    isActive: 'N',
    orderStatus: 'created',
    timeline: [
      {
        status: 'created',
        timestamp: '2026-12-03T08:05:00Z',
        actor: 'Sistem Penjualan',
        note: 'Transaksi dibuat lalu di-void atas permintaan pelanggan.',
      },
    ],
    createdAt: '2026-12-03T08:05:00Z',
    updatedAt: '2026-12-03T08:25:00Z',
  },
  {
    id: 'SLS-009',
    invoiceNo: 'INV-202611-018',
    saleDate: '2026-11-28',
    customerName: 'CV Karya Mandiri',
    customerEmail: 'finance@karyamandiri.example',
    paymentMethod: 'QRIS',
    items: [
      {
        id: 'IT-3',
        productId: 'PRD-002',
        productName: 'Mechanical Keyboard TKL',
        qty: 5,
        unitPrice: 950000,
      },
    ],
    totalAmount: 4750000,
    notes: 'Sudah lunas via QRIS.',
    isActive: 'Y',
    orderStatus: 'shipping',
    timeline: [
      {
        status: 'created',
        timestamp: '2026-11-28T13:15:00Z',
        actor: 'Sistem Penjualan',
        note: 'Pembayaran QRIS terverifikasi otomatis saat checkout.',
      },
      {
        status: 'processing',
        timestamp: '2026-11-28T15:30:00Z',
        actor: 'Tim Gudang',
        note: '5 unit Mechanical Keyboard TKL lolos quality check & dikemas.',
      },
      {
        status: 'shipping',
        timestamp: '2026-11-29T08:00:00Z',
        actor: 'Kurir SiCepat',
        note: 'Dalam pengantaran menuju alamat CV Karya Mandiri Bandung.',
      },
    ],
    createdAt: '2026-11-28T13:15:00Z',
    updatedAt: '2026-11-29T08:00:00Z',
  },
  {
    id: 'SLS-010',
    invoiceNo: 'INV-202611-012',
    saleDate: '2026-11-21',
    customerName: 'Raka Pratama',
    customerEmail: 'raka.pratama@example.com',
    paymentMethod: 'Cash',
    items: [
      {
        id: 'IT-4',
        productId: 'PRD-003',
        productName: 'Ergonomic Mesh Chair',
        qty: 1,
        unitPrice: 2750000,
      },
    ],
    totalAmount: 2750000,
    notes: 'Dibatalkan karena pergantian tipe kursi.',
    isActive: 'N',
    orderStatus: 'processing',
    timeline: [
      {
        status: 'created',
        timestamp: '2026-11-21T16:40:00Z',
        actor: 'Sistem Penjualan',
        note: 'Pesanan tunai dicatat dan menunggu persiapan unit.',
      },
      {
        status: 'processing',
        timestamp: '2026-11-22T10:10:00Z',
        actor: 'Tim Gudang',
        note: 'Unit kursi selesai dirakit sebelum di-void.',
      },
    ],
    createdAt: '2026-11-21T16:40:00Z',
    updatedAt: '2026-11-22T10:10:00Z',
  },
];

interface SalesState {
  items: SaleRecord[];
  isLoading: boolean;
}

const initialState: SalesState = {
  items: INITIAL_SALES,
  isLoading: false,
};

export const fetchSales = createAsyncThunk(
  'sales/fetch',
  async (limit: DataLimit, { getState }) => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const state = getState() as { sales: SalesState };
    const all = state.sales.items;
    return limit === 'ALL' ? all : all.slice(0, limit);
  },
);

export const saveSale = createAsyncThunk(
  'sales/save',
  async (payload: SaleFormPayload): Promise<SaleRecord> => {
    await new Promise((resolve) => setTimeout(resolve, 250));
    const now = new Date().toISOString();
    const initialTimeline: SaleTimelineEntry[] = payload.timeline ?? [
      {
        status: 'created',
        timestamp: now,
        actor: 'Administrator',
        note: `Pesanan ${payload.invoiceNo} dibuat untuk ${payload.customerName}.`,
      },
    ];
    return {
      ...payload,
      id: payload.id ?? `SLS-${String(Math.floor(100 + Math.random() * 900))}`,
      orderStatus: payload.orderStatus ?? 'created',
      timeline: initialTimeline,
      createdAt: now,
      updatedAt: now,
    };
  },
);

export const advanceSaleStatus = createAsyncThunk(
  'sales/advanceStatus',
  async ({
    id,
    nextStatus,
    note,
  }: {
    id: string;
    nextStatus: SaleOrderStatus;
    note?: string;
  }) => {
    await new Promise((resolve) => setTimeout(resolve, 220));
    const now = new Date().toISOString();
    const meta = DEFAULT_STAGE_META[nextStatus];
    const entry: SaleTimelineEntry = {
      status: nextStatus,
      timestamp: now,
      actor: meta.actor,
      note: note?.trim() || meta.note,
    };
    return { id, nextStatus, entry, updatedAt: now };
  },
);

export const deleteSale = createAsyncThunk('sales/delete', async (id: string) => {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return id;
});

export const voidSale = createAsyncThunk(
  'sales/void',
  async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return id;
  },
);

export const importSales = createAsyncThunk(
  'sales/import',
  async (payloads: SaleFormPayload[]): Promise<SaleRecord[]> => {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const now = new Date().toISOString();
    return payloads.map((p, idx) => ({
      ...p,
      id: `SLS-${String(Math.floor(100 + Math.random() * 900) + idx)}`,
      orderStatus: p.orderStatus ?? 'created',
      timeline: p.timeline ?? [
        {
          status: 'created',
          timestamp: now,
          actor: 'Impor Excel',
          note: `Pesanan ${p.invoiceNo} diimpor ke sistem.`,
        },
      ],
      createdAt: now,
      updatedAt: now,
    }));
  },
);

export function getNextSaleStatus(
  current: SaleOrderStatus,
): SaleOrderStatus | null {
  const idx = SALE_ORDER_FLOW.indexOf(current);
  if (idx < 0 || idx >= SALE_ORDER_FLOW.length - 1) return null;
  return SALE_ORDER_FLOW[idx + 1];
}

const salesSlice = createSlice({
  name: 'sales',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSales.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchSales.fulfilled, (state, action) => {
        state.isLoading = false;
        state.items = action.payload;
      })
      .addCase(fetchSales.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(saveSale.fulfilled, (state, action) => {
        const idx = state.items.findIndex((s) => s.id === action.payload.id);
        if (idx >= 0) {
          state.items[idx] = {
            ...state.items[idx],
            ...action.payload,
            orderStatus: state.items[idx].orderStatus,
            timeline: state.items[idx].timeline,
            createdAt: state.items[idx].createdAt,
          };
        } else {
          state.items.unshift(action.payload);
        }
      })
      .addCase(advanceSaleStatus.fulfilled, (state, action) => {
        const sale = state.items.find((s) => s.id === action.payload.id);
        if (sale) {
          sale.orderStatus = action.payload.nextStatus;
          sale.timeline.push(action.payload.entry);
          sale.updatedAt = action.payload.updatedAt;
        }
      })
      .addCase(deleteSale.fulfilled, (state, action) => {
        state.items = state.items.filter((s) => s.id !== action.payload);
      })
      .addCase(voidSale.fulfilled, (state, action) => {
        const sale = state.items.find((s) => s.id === action.payload);
        if (sale) {
          sale.isActive = 'N';
          sale.updatedAt = new Date().toISOString();
        }
      })
      .addCase(importSales.fulfilled, (state, action) => {
        state.items.unshift(...action.payload);
      });
  },
});

export default salesSlice.reducer;
