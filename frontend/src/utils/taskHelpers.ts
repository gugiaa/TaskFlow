import type { Task, TaskPriority, TaskStatus } from '../types/task';

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; badgeClass: string }
> = {
  high: {
    label: 'Alta',
    badgeClass: 'bg-rose-50 text-rose-800 border-rose-200',
  },
  medium: {
    label: 'Média',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  low: {
    label: 'Baixa',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
};

export const STATUS_META: Record<
  TaskStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'Pendente',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  in_progress: {
    label: 'Em andamento',
    badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
  },
  completed: {
    label: 'Concluída',
    badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  },
};

export function getSubtaskProgress(task: Task): {
  total: number;
  completed: number;
  percentage: number;
} {
  const subtasks = task.subtasks ?? [];
  const total = subtasks.length;
  if (total === 0) {
    return { total: 0, completed: 0, percentage: 0 };
  }
  const completed = subtasks.filter((sub) => sub.status === 'completed').length;
  return {
    total,
    completed,
    percentage: Math.round((completed / total) * 100),
  };
}

export function hasOpenSubtasks(task: Task): boolean {
  return (task.subtasks ?? []).some((sub) => sub.status !== 'completed');
}

export function formatDueDate(dateValue: string | null): string | null {
  if (!dateValue) return null;
  const [year, month, day] = dateValue.split('-');
  if (!year || !month || !day) return dateValue;
  return `${day}/${month}/${year}`;
}
