import type { User } from '../types/auth';
import type {
  CreateTaskPayload,
  Task,
  TaskFilters,
  UpdateTaskPayload,
} from '../types/task';
import { ApiRequestError } from './apiClient';

interface StoredUser extends User {
  password: string;
}

interface MockDatabase {
  users: StoredUser[];
  tasks: Task[];
}

const DB_STORAGE_KEY = 'taskflow_mock_db_v1';
const DEMO_USER_ID = 'usr_demo_1';

function buildSeedDatabase(): MockDatabase {
  const now = new Date().toISOString();

  return {
    users: [
      {
        id: DEMO_USER_ID,
        name: 'Guga Silva',
        email: 'guga@web2.edu.br',
        password: '123456',
        createdAt: now,
      },
    ],
    tasks: [
      {
        id: 'tsk_101',
        userId: DEMO_USER_ID,
        parentId: null,
        title: 'Preparar apresentação do projeto de WEB 2',
        description:
          'Demonstrar login, cadastro com prioridade, composição de subtarefas e integração com os dois bancos.',
        priority: 'high',
        status: 'in_progress',
        dueDate: '2026-12-09',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'tsk_102',
        userId: DEMO_USER_ID,
        parentId: 'tsk_101',
        title: 'Conectar camada taskService aos endpoints do Raul',
        description: 'Trocar VITE_USE_MOCK=false e validar JWT e payloads JSON.',
        priority: 'high',
        status: 'pending',
        dueDate: '2026-12-07',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'tsk_103',
        userId: DEMO_USER_ID,
        parentId: 'tsk_101',
        title: 'Validar regra de bloqueio ao concluir tarefa pai',
        description: 'Garantir retorno 409 PARENT_HAS_OPEN_SUBTASKS quando existir subtarefa aberta.',
        priority: 'medium',
        status: 'completed',
        dueDate: '2026-12-06',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'tsk_104',
        userId: DEMO_USER_ID,
        parentId: 'tsk_101',
        title: 'Revisar componentes de UI para explicação ao vivo',
        description: 'Mapear TaskRow, SubtaskItem e TaskFormPanel para mostrar ao professor.',
        priority: 'low',
        status: 'completed',
        dueDate: '2026-12-06',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'tsk_201',
        userId: DEMO_USER_ID,
        parentId: null,
        title: 'Conferir modelagem Relacional + MongoDB com a dupla',
        description: 'Confirmar que usuários ficam no banco SQL e documentos de tarefas no MongoDB.',
        priority: 'medium',
        status: 'pending',
        dueDate: '2026-12-05',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'tsk_301',
        userId: DEMO_USER_ID,
        parentId: null,
        title: 'Definir contrato REST entre Frontend e Backend',
        description: 'Documentação fechada com 8 rotas e formato único de erros.',
        priority: 'low',
        status: 'completed',
        dueDate: '2026-12-03',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'tsk_302',
        userId: DEMO_USER_ID,
        parentId: 'tsk_301',
        title: 'Padronizar payload de prioridade e status',
        description: 'Valores em inglês estáveis no JSON e traduzidos na interface.',
        priority: 'low',
        status: 'completed',
        dueDate: '2026-12-03',
        createdAt: now,
        updatedAt: now,
      },
    ],
  };
}

function readDb(): MockDatabase {
  const raw = localStorage.getItem(DB_STORAGE_KEY);
  if (!raw) {
    const seed = buildSeedDatabase();
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  try {
    return JSON.parse(raw) as MockDatabase;
  } catch {
    const seed = buildSeedDatabase();
    localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

function writeDb(db: MockDatabase): void {
  localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
}

function wait(ms = 180): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function stripPassword(user: StoredUser): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function makeMockToken(userId: string): string {
  return `mock-jwt.${btoa(userId)}.signature`;
}

function decodeMockUserId(token: string | null): string {
  if (!token || !token.startsWith('mock-jwt.')) {
    throw new ApiRequestError(401, 'UNAUTHORIZED', 'Sessão expirada ou inválida. Faça login novamente.');
  }
  const parts = token.split('.');
  if (parts.length < 2) {
    throw new ApiRequestError(401, 'UNAUTHORIZED', 'Token inválido.');
  }
  try {
    return atob(parts[1]);
  } catch {
    throw new ApiRequestError(401, 'UNAUTHORIZED', 'Token inválido.');
  }
}

function buildTaskTree(allTasks: Task[], userId: string): Task[] {
  const userTasks = allTasks.filter((t) => t.userId === userId);
  const childrenByParent = new Map<string, Task[]>();

  for (const task of userTasks) {
    if (task.parentId) {
      const existing = childrenByParent.get(task.parentId) ?? [];
      existing.push({ ...task });
      childrenByParent.set(task.parentId, existing);
    }
  }

  return userTasks
    .filter((t) => t.parentId === null)
    .map((parent) => ({
      ...parent,
      subtasks: childrenByParent.get(parent.id) ?? [],
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export const mockDb = {
  async login(email: string, password: string): Promise<{ token: string; user: User }> {
    await wait();
    const db = readDb();
    const normalizedEmail = email.trim().toLowerCase();
    const found = db.users.find((u) => u.email.toLowerCase() === normalizedEmail);

    if (!found || found.password !== password) {
      throw new ApiRequestError(401, 'INVALID_CREDENTIALS', 'E-mail ou senha incorretos.');
    }

    return {
      token: makeMockToken(found.id),
      user: stripPassword(found),
    };
  },

  async register(name: string, email: string, password: string): Promise<{ token: string; user: User }> {
    await wait();
    const db = readDb();
    const normalizedEmail = email.trim().toLowerCase();

    if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
      throw new ApiRequestError(409, 'EMAIL_ALREADY_EXISTS', 'Este e-mail já está cadastrado.');
    }

    const newUser: StoredUser = {
      id: generateId('usr'),
      name: name.trim(),
      email: normalizedEmail,
      password,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDb(db);

    return {
      token: makeMockToken(newUser.id),
      user: stripPassword(newUser),
    };
  },

  async getMe(token: string | null): Promise<{ user: User }> {
    await wait(120);
    const userId = decodeMockUserId(token);
    const db = readDb();
    const found = db.users.find((u) => u.id === userId);
    if (!found) {
      throw new ApiRequestError(401, 'UNAUTHORIZED', 'Usuário da sessão não encontrado.');
    }
    return { user: stripPassword(found) };
  },

  async listTasks(token: string | null, filters: TaskFilters = {}): Promise<{ tasks: Task[] }> {
    await wait();
    const userId = decodeMockUserId(token);
    const db = readDb();
    const tree = buildTaskTree(db.tasks, userId);

    const search = filters.search?.trim().toLowerCase() || '';
    const statusFilter = filters.status && filters.status !== 'all' ? filters.status : null;
    const priorityFilter = filters.priority && filters.priority !== 'all' ? filters.priority : null;

    const filtered = tree.filter((task) => {
      const subtasks = task.subtasks ?? [];
      const matchesStatus = !statusFilter || task.status === statusFilter;
      const matchesPriority = !priorityFilter || task.priority === priorityFilter;
      const matchesSearch =
        !search ||
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search) ||
        subtasks.some(
          (sub) =>
            sub.title.toLowerCase().includes(search) ||
            sub.description.toLowerCase().includes(search),
        );

      return matchesStatus && matchesPriority && matchesSearch;
    });

    return { tasks: filtered };
  },

  async getTaskById(token: string | null, id: string): Promise<{ task: Task }> {
    await wait(120);
    const userId = decodeMockUserId(token);
    const db = readDb();
    const target = db.tasks.find((t) => t.id === id && t.userId === userId);
    if (!target) {
      throw new ApiRequestError(404, 'TASK_NOT_FOUND', 'Tarefa não encontrada.');
    }
    const subtasks = db.tasks.filter((t) => t.parentId === target.id && t.userId === userId);
    return { task: { ...target, subtasks } };
  },

  async createTask(token: string | null, payload: CreateTaskPayload): Promise<{ task: Task }> {
    await wait();
    const userId = decodeMockUserId(token);
    const db = readDb();
    const parentId = payload.parentId ?? null;

    if (parentId) {
      const parent = db.tasks.find((t) => t.id === parentId && t.userId === userId);
      if (!parent) {
        throw new ApiRequestError(404, 'TASK_NOT_FOUND', 'Tarefa principal não encontrada.');
      }
      if (parent.parentId !== null) {
        throw new ApiRequestError(
          400,
          'NESTING_LIMIT_EXCEEDED',
          'Limite de 1 nível: não é permitido criar subtarefa dentro de outra subtarefa.',
        );
      }
    }

    const now = new Date().toISOString();
    const newTask: Task = {
      id: generateId('tsk'),
      userId,
      parentId,
      title: payload.title.trim(),
      description: payload.description?.trim() ?? '',
      priority: payload.priority,
      status: payload.status ?? 'pending',
      dueDate: payload.dueDate || null,
      createdAt: now,
      updatedAt: now,
      subtasks: parentId ? undefined : [],
    };

    db.tasks.push(newTask);
    writeDb(db);

    return { task: newTask };
  },

  async updateTask(
    token: string | null,
    id: string,
    payload: UpdateTaskPayload,
  ): Promise<{ task: Task }> {
    await wait(140);
    const userId = decodeMockUserId(token);
    const db = readDb();
    const index = db.tasks.findIndex((t) => t.id === id && t.userId === userId);

    if (index === -1) {
      throw new ApiRequestError(404, 'TASK_NOT_FOUND', 'Tarefa não encontrada.');
    }

    const current = db.tasks[index];
    const children = db.tasks.filter((t) => t.parentId === current.id && t.userId === userId);

    if (
      payload.status === 'completed' &&
      current.parentId === null &&
      children.some((child) => child.status !== 'completed')
    ) {
      throw new ApiRequestError(
        409,
        'PARENT_HAS_OPEN_SUBTASKS',
        'Conclua ou remova todas as subtarefas pendentes antes de concluir a tarefa principal.',
      );
    }

    const updated: Task = {
      ...current,
      title: payload.title !== undefined ? payload.title.trim() : current.title,
      description:
        payload.description !== undefined ? payload.description.trim() : current.description,
      priority: payload.priority ?? current.priority,
      status: payload.status ?? current.status,
      dueDate: payload.dueDate !== undefined ? payload.dueDate : current.dueDate,
      updatedAt: new Date().toISOString(),
    };

    db.tasks[index] = updated;
    writeDb(db);

    return {
      task: updated.parentId === null ? { ...updated, subtasks: children } : updated,
    };
  },

  async deleteTask(token: string | null, id: string): Promise<{ deletedIds: string[] }> {
    await wait(140);
    const userId = decodeMockUserId(token);
    const db = readDb();
    const target = db.tasks.find((t) => t.id === id && t.userId === userId);

    if (!target) {
      throw new ApiRequestError(404, 'TASK_NOT_FOUND', 'Tarefa não encontrada.');
    }

    const deletedIds = db.tasks
      .filter((t) => t.userId === userId && (t.id === id || t.parentId === id))
      .map((t) => t.id);

    db.tasks = db.tasks.filter((t) => !deletedIds.includes(t.id));
    writeDb(db);

    return { deletedIds };
  },
};
