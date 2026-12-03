export interface ProductRecord {
  id: string;
  sku: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  unit: string;
  weight: number;
  supplier: string;
  isActive: 'Y' | 'N';
  description: string;
  createdAt: string;
  updatedAt: string;
}

export type ProductFormPayload = Omit<ProductRecord, 'id' | 'createdAt' | 'updatedAt'> & {
  id?: string;
};
