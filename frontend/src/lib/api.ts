import type {
  AuthResponse,
  DashboardResponse,
  DataType,
  LogItem,
  LogType,
  PlannerItem,
} from '../types';
import { getLocalTimeZone } from './time';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080').replace(/\/+$/, '');
const TOKEN_KEY = 'daylog_token';
const USER_KEY = 'daylog_user';

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function clearStoredAuth(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const msg =
      (data && typeof data.message === 'string' && data.message) ||
      `Request failed with status ${res.status}`;
    if (res.status === 401 && path !== '/api/auth/login' && path !== '/api/auth/google') {
      clearStoredAuth();
      window.dispatchEvent(new Event('daylog:unauthorized'));
    }
    throw new ApiError(res.status, msg);
  }

  return data as T;
}

const tzParam = () => `tz=${encodeURIComponent(getLocalTimeZone())}`;

export const api = {
  // Auth
  register(payload: { uname: string; email: string; pwd: string }) {
    return request<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  login(payload: { email: string; pwd: string }) {
    return request<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  googleAuth(idToken: string) {
    return request<AuthResponse>('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
  },

  // Log Types
  listLogTypes() {
    return request<LogType[]>('/api/log-types');
  },
  createLogType(payload: { description: string; dataType: DataType; isDefault: boolean }) {
    return request<LogType>('/api/log-types', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateLogType(id: number, payload: { description?: string; dataType?: DataType; isDefault?: boolean }) {
    return request<LogType>(`/api/log-types/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },
  deleteLogType(id: number) {
    return request<void>(`/api/log-types/${id}`, { method: 'DELETE' });
  },

  // Planner
  getPlanner(date: string) {
    return request<PlannerItem[]>(`/api/planner?date=${encodeURIComponent(date)}&${tzParam()}`);
  },
  addToPlanner(payload: { logTypeId: number; planDate: string }) {
    return request<PlannerItem>(`/api/planner?${tzParam()}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  removeFromPlanner(planId: number) {
    return request<void>(`/api/planner/${planId}`, { method: 'DELETE' });
  },

  // Log Items
  listLogs(date?: string) {
    const query = date ? `?date=${encodeURIComponent(date)}&${tzParam()}` : `?${tzParam()}`;
    return request<LogItem[]>(`/api/logs${query}`);
  },
  createLog(payload: { logTypeId: number; value?: string | null; time?: string }) {
    return request<LogItem>(`/api/logs?${tzParam()}`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },
  updateLog(logId: number, payload: { value?: string | null; time?: string }) {
    return request<LogItem>(`/api/logs/${logId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },
  deleteLog(logId: number) {
    return request<void>(`/api/logs/${logId}`, { method: 'DELETE' });
  },

  // Dashboard
  getDashboard(days = 7) {
    return request<DashboardResponse>(`/api/dashboard?days=${days}&${tzParam()}`);
  },
};
