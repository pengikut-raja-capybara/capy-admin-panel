export type PaymentMethod = 'Transfer' | 'Cash' | 'QRIS' | 'Card';

export type SaleOrderStatus =
  | 'created'
  | 'processing'
  | 'shipping'
  | 'delivered'
  | 'completed';

export const SALE_ORDER_FLOW: readonly SaleOrderStatus[] = [
  'created',
  'processing',
  'shipping',
  'delivered',
  'completed',
] as const;

export interface SaleTimelineEntry {
  status: SaleOrderStatus;
  timestamp: string;
  actor: string;
  note: string;
}

export interface SaleLineItem {
  id: string;
  productId: string;
  productName: string;
  qty: number;
  unitPrice: number;
}

export interface SaleRecord {
  id: string;
  invoiceNo: string;
  saleDate: string;
  customerName: string;
  customerEmail: string;
  paymentMethod: PaymentMethod;
  items: SaleLineItem[];
  totalAmount: number;
  notes: string;
  isActive: 'Y' | 'N';
  orderStatus: SaleOrderStatus;
  timeline: SaleTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export type SaleFormPayload = Omit<
  SaleRecord,
  'id' | 'createdAt' | 'updatedAt' | 'orderStatus' | 'timeline'
> & {
  id?: string;
  orderStatus?: SaleOrderStatus;
  timeline?: SaleTimelineEntry[];
};
