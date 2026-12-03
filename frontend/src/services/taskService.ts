import type {
  CreateTaskPayload,
  Task,
  TaskFilters,
  UpdateTaskPayload,
} from '../types/task';
import { apiRequest, IS_MOCK_MODE, tokenStorage } from './apiClient';
import { mockDb } from './mockDb';

export interface TaskRepository {
  list(filters?: TaskFilters): Promise<{ tasks: Task[] }>;
  getById(id: string): Promise<{ task: Task }>;
  create(payload: CreateTaskPayload): Promise<{ task: Task }>;
  update(id: string, payload: UpdateTaskPayload): Promise<{ task: Task }>;
  remove(id: string): Promise<{ deletedIds: string[] }>;
}

const httpTaskRepository: TaskRepository = {
  list(filters = {}) {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== 'all') {
      params.set('status', filters.status);
    }
    if (filters.priority && filters.priority !== 'all') {
      params.set('priority', filters.priority);
    }
    if (filters.search?.trim()) {
      params.set('search', filters.search.trim());
    }
    const query = params.toString();
    return apiRequest<{ tasks: Task[] }>(`/tasks${query ? `?${query}` : ''}`, {
      method: 'GET',
    });
  },

  getById(id) {
    return apiRequest<{ task: Task }>(`/tasks/${id}`, {
      method: 'GET',
    });
  },

  create(payload) {
    return apiRequest<{ task: Task }>('/tasks', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  update(id, payload) {
    return apiRequest<{ task: Task }>(`/tasks/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    });
  },

  remove(id) {
    return apiRequest<{ deletedIds: string[] }>(`/tasks/${id}`, {
      method: 'DELETE',
    });
  },
};

const mockTaskRepository: TaskRepository = {
  list(filters) {
    return mockDb.listTasks(tokenStorage.get(), filters);
  },

  getById(id) {
    return mockDb.getTaskById(tokenStorage.get(), id);
  },

  create(payload) {
    return mockDb.createTask(tokenStorage.get(), payload);
  },

  update(id, payload) {
    return mockDb.updateTask(tokenStorage.get(), id, payload);
  },

  remove(id) {
    return mockDb.deleteTask(tokenStorage.get(), id);
  },
};

export const taskService: TaskRepository = IS_MOCK_MODE
  ? mockTaskRepository
  : httpTaskRepository;
