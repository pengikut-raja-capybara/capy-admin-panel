export interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'staff';
  isActive: 'Y' | 'N';
  createdAt: string;
}

export interface UserFormPayload {
  id?: string;
  name: string;
  email: string;
  role: 'admin' | 'manager' | 'staff';
  isActive: 'Y' | 'N';
}
