export type Priority = 'low' | 'medium' | 'high';
export type Status = 'pending' | 'in_progress' | 'completed';
export interface User { id: string; name: string; email: string }
export interface Task {
  id: string; parentId: string | null; title: string; description: string;
  priority: Priority; status: Status; dueDate: string | null; subtasks?: Task[];
}

export const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '') || 'http://localhost:3333/api';
const TOKEN_KEY = 'taskflow_auth_token';
export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string) => localStorage.setItem(TOKEN_KEY, t);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Envia JWT no header e padroniza erros vindos da API Go
async function req<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body) headers.set('Content-Type', 'application/json');
  const token = getToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });
  if (!res.ok) {
    const body = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(body?.error?.message || `Erro (${res.status})`);
  }
  return (await res.json()) as T;
}

// Endpoints da API Go (SQLite para usuários, MongoDB para tarefas)
export const api = {
  login: (email: string, password: string) =>
    req<{ token: string; user: User }>('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name: string, email: string, password: string) =>
    req<{ token: string; user: User }>('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  me: () => req<{ user: User }>('/auth/me'),
  listTasks: (f: { status?: string; priority?: string; search?: string } = {}) => {
    const p = new URLSearchParams();
    if (f.status && f.status !== 'all') p.set('status', f.status);
    if (f.priority && f.priority !== 'all') p.set('priority', f.priority);
    if (f.search?.trim()) p.set('search', f.search.trim());
    return req<{ tasks: Task[] }>(`/tasks${p.toString() ? `?${p}` : ''}`);
  },
  createTask: (data: Partial<Task>) => req<{ task: Task }>('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  updateTask: (id: string, data: Partial<Task>) => req<{ task: Task }>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteTask: (id: string) => req<{ deletedIds: string[] }>(`/tasks/${id}`, { method: 'DELETE' }),
};
