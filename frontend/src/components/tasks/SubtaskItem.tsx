import {
  ArrowBendDownRight,
  CalendarBlank,
  CheckCircle,
  Circle,
  PencilSimple,
  Trash,
} from '@phosphor-icons/react';
import { useState } from 'react';
import type { Task, TaskStatus } from '../../types/task';
import { formatDueDate } from '../../utils/taskHelpers';
import { PriorityBadge } from '../ui/Badges';

interface SubtaskItemProps {
  subtask: Task;
  isBusy: boolean;
  onStatusChange: (task: Task, nextStatus: TaskStatus) => Promise<void>;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => Promise<void>;
}

export function SubtaskItem({
  subtask,
  isBusy,
  onStatusChange,
  onEdit,
  onDelete,
}: SubtaskItemProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isCompleted = subtask.status === 'completed';
  const formattedDate = formatDueDate(subtask.dueDate);

  return (
    <div className="py-2.5 px-3 sm:px-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <ArrowBendDownRight
            size={14}
            weight="regular"
            aria-hidden="true"
            className="mt-1 shrink-0 text-[var(--muted)]"
          />

          <button
            type="button"
            disabled={isBusy}
            onClick={() =>
              onStatusChange(subtask, isCompleted ? 'pending' : 'completed')
            }
            aria-label={
              isCompleted
                ? `Reabrir subtarefa ${subtask.title}`
                : `Concluir subtarefa ${subtask.title}`
            }
            className="mt-0.5 shrink-0 rounded-full text-[var(--muted)] hover:text-[var(--primary)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            {isCompleted ? (
              <CheckCircle
                size={18}
                weight="fill"
                className="text-[var(--primary)]"
              />
            ) : (
              <Circle size={18} weight="regular" />
            )}
          </button>

          <div className="min-w-0 flex-1 space-y-1">
            <p
              className={`text-sm font-medium leading-snug ${
                isCompleted
                  ? 'line-through text-[var(--muted)]'
                  : 'text-[var(--ink)]'
              }`}
            >
              {subtask.title}
            </p>
            {subtask.description && (
              <p className="text-xs text-[var(--muted)] leading-relaxed max-w-[65ch]">
                {subtask.description}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-3 pt-0.5">
              <PriorityBadge priority={subtask.priority} />
              {formattedDate && (
                <span className="inline-flex items-center gap-1 text-xs text-[var(--muted)] font-mono">
                  <CalendarBlank size={12} weight="regular" aria-hidden="true" />
                  {formattedDate}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 pl-11 sm:pl-0 shrink-0">
          <select
            aria-label={`Status da subtarefa ${subtask.title}`}
            disabled={isBusy}
            value={subtask.status}
            onChange={(e) =>
              onStatusChange(subtask, e.target.value as TaskStatus)
            }
            className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] disabled:opacity-50"
          >
            <option value="pending">Pendente</option>
            <option value="in_progress">Em andamento</option>
            <option value="completed">Concluída</option>
          </select>

          <button
            type="button"
            disabled={isBusy}
            onClick={() => onEdit(subtask)}
            aria-label={`Editar subtarefa ${subtask.title}`}
            title="Editar subtarefa"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <PencilSimple size={14} weight="regular" aria-hidden="true" />
          </button>

          {!confirmDelete ? (
            <button
              type="button"
              disabled={isBusy}
              onClick={() => setConfirmDelete(true)}
              aria-label={`Excluir subtarefa ${subtask.title}`}
              title="Excluir subtarefa"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[oklch(0.96_0.025_25)] hover:text-[oklch(0.45_0.17_25)] active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <Trash size={14} weight="regular" aria-hidden="true" />
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setConfirmDelete(false)}
                className="rounded-md px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]"
              >
                Não
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={async () => {
                  await onDelete(subtask);
                  setConfirmDelete(false);
                }}
                className="rounded-md bg-[oklch(0.48_0.18_25)] px-2 py-1 text-xs font-medium text-white hover:bg-[oklch(0.42_0.18_25)]"
              >
                Excluir
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
