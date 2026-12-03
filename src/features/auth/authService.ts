import type { LoginPayload, LoginResponse, User } from '@/features/auth/authTypes';
import { STORAGE_KEYS, storage } from '@/utils/storage';

const MOCK_USER: User = {
  id: 'usr-001',
  name: 'Administrator',
  email: 'admin@example.com',
  role: 'admin',
};

export const authService = {
  async login(payload: LoginPayload): Promise<LoginResponse> {
    await new Promise((resolve) => setTimeout(resolve, 500));
    if (!payload.email.includes('@') || !payload.password) {
      throw new Error('Invalid credentials');
    }
    const response: LoginResponse = {
      user: { ...MOCK_USER, email: payload.email },
      token: `mock-jwt-${Date.now()}`,
    };
    await storage.setItem(STORAGE_KEYS.AUTH_TOKEN, response.token);
    await storage.setItem(STORAGE_KEYS.AUTH_USER, response.user);
    return response;
  },

  async logout(): Promise<void> {
    await storage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
    await storage.removeItem(STORAGE_KEYS.AUTH_USER);
  },

  async restoreSession(): Promise<{ user: User | null; token: string | null }> {
    await new Promise((resolve) => setTimeout(resolve, 350));
    const [token, user] = await Promise.all([
      storage.getItem<string>(STORAGE_KEYS.AUTH_TOKEN),
      storage.getItem<User>(STORAGE_KEYS.AUTH_USER),
    ]);
    return { token, user };
  },

  async changePassword(_payload: {
    currentPassword: string;
    newPassword: string;
  }): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, 400));
  },
};
