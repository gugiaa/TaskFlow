import {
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
    <div className="flex flex-col gap-2 py-3 px-4 sm:pl-11 sm:pr-4 bg-slate-50/70">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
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
            className="mt-0.5 shrink-0 rounded-md text-slate-600 hover:text-blue-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            {isCompleted ? (
              <CheckCircle size={18} weight="fill" className="text-emerald-700" />
            ) : (
              <Circle size={18} weight="regular" />
            )}
          </button>

          <div className="min-w-0 flex-1 space-y-1">
            <p
              className={`text-sm font-medium leading-snug ${
                isCompleted ? 'line-through text-slate-500' : 'text-slate-900'
              }`}
            >
              {subtask.title}
            </p>
            {subtask.description && (
              <p className="text-xs text-slate-600 leading-relaxed max-w-[65ch]">
                {subtask.description}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              <PriorityBadge priority={subtask.priority} />
              {formattedDate && (
                <span className="inline-flex items-center gap-1 text-xs text-slate-600 font-mono">
                  <CalendarBlank size={13} weight="regular" aria-hidden="true" />
                  {formattedDate}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 pl-7 sm:pl-0 shrink-0">
          <select
            aria-label={`Status da subtarefa ${subtask.title}`}
            disabled={isBusy}
            value={subtask.status}
            onChange={(e) =>
              onStatusChange(subtask, e.target.value as TaskStatus)
            }
            className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 disabled:opacity-50"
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
            className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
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
              className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-slate-300 bg-white text-rose-700 hover:bg-rose-50 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <Trash size={14} weight="regular" aria-hidden="true" />
            </button>
          ) : (
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setConfirmDelete(false)}
                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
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
                className="rounded-md bg-rose-700 px-2 py-1 text-xs font-medium text-white hover:bg-rose-800"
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
