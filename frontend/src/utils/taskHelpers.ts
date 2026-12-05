import type { Task, TaskPriority, TaskStatus } from '../types/task';

export const PRIORITY_META: Record<
  TaskPriority,
  { label: string; dotClass: string; textClass: string }
> = {
  high: {
    label: 'Alta',
    dotClass: 'bg-[oklch(0.52_0.19_25)]',
    textClass: 'text-[oklch(0.45_0.17_25)]',
  },
  medium: {
    label: 'Média',
    dotClass: 'bg-[oklch(0.62_0.15_70)]',
    textClass: 'text-[oklch(0.46_0.12_65)]',
  },
  low: {
    label: 'Baixa',
    dotClass: 'bg-[oklch(0.62_0.015_145)]',
    textClass: 'text-[var(--ink-secondary)]',
  },
};

export const STATUS_META: Record<
  TaskStatus,
  { label: string; pillClass: string }
> = {
  pending: {
    label: 'Pendente',
    pillClass: 'bg-[var(--surface)] text-[var(--ink-secondary)]',
  },
  in_progress: {
    label: 'Em andamento',
    pillClass: 'bg-[oklch(0.94_0.03_235)] text-[oklch(0.38_0.12_235)]',
  },
  completed: {
    label: 'Concluída',
    pillClass: 'bg-[var(--primary-soft)] text-[var(--primary-ink)]',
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
