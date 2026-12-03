import type { AuthResponse, LoginPayload, RegisterPayload, User } from '../types/auth';
import { apiRequest, IS_MOCK_MODE, tokenStorage } from './apiClient';
import { mockDb } from './mockDb';

export interface AuthRepository {
  login(payload: LoginPayload): Promise<AuthResponse>;
  register(payload: RegisterPayload): Promise<AuthResponse>;
  getMe(): Promise<{ user: User }>;
}

const httpAuthRepository: AuthRepository = {
  login(payload) {
    return apiRequest<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  register(payload) {
    return apiRequest<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  getMe() {
    return apiRequest<{ user: User }>('/auth/me', {
      method: 'GET',
    });
  },
};

const mockAuthRepository: AuthRepository = {
  login(payload) {
    return mockDb.login(payload.email, payload.password);
  },

  register(payload) {
    return mockDb.register(payload.name, payload.email, payload.password);
  },

  getMe() {
    return mockDb.getMe(tokenStorage.get());
  },
};

export const authService: AuthRepository = IS_MOCK_MODE
  ? mockAuthRepository
  : httpAuthRepository;
