export interface TargetRecord {
  id: string;
  month: number; // 1..12
  year: number;
  targetAmount: number; // in IDR (e.g. 90_000_000)
  notes: string;
  isActive: 'Y' | 'N';
  createdAt: string;
  updatedAt: string;
}

export type TargetFormPayload = Omit<
  TargetRecord,
  'id' | 'createdAt' | 'updatedAt'
> & {
  id?: string;
};
