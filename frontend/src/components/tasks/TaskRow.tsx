import {
  CalendarBlank,
  CaretDown,
  CaretRight,
  CheckCircle,
  Circle,
  LockSimple,
  PencilSimple,
  Plus,
  Trash,
  WarningCircle,
} from '@phosphor-icons/react';
import { useState, type ReactNode } from 'react';
import type { Task, TaskStatus } from '../../types/task';
import {
  formatDueDate,
  getSubtaskProgress,
  hasOpenSubtasks,
} from '../../utils/taskHelpers';
import { PriorityBadge, StatusBadge } from '../ui/Badges';
import { SubtaskItem } from './SubtaskItem';

interface TaskRowProps {
  task: Task;
  isExpanded: boolean;
  busyTaskId: string | null;
  rowError: string | null;
  inlineComposer?: ReactNode;
  onToggleExpand: (taskId: string) => void;
  onStatusChange: (task: Task, nextStatus: TaskStatus) => Promise<void>;
  onAddSubtask: (parentTask: Task) => void;
  onEditTask: (task: Task, parentTitle?: string) => void;
  onDeleteTask: (task: Task) => Promise<void>;
}

export function TaskRow({
  task,
  isExpanded,
  busyTaskId,
  rowError,
  inlineComposer,
  onToggleExpand,
  onStatusChange,
  onAddSubtask,
  onEditTask,
  onDeleteTask,
}: TaskRowProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  const subtasks = task.subtasks ?? [];
  const progress = getSubtaskProgress(task);
  const blockedBySubtasks = task.status !== 'completed' && hasOpenSubtasks(task);
  const isCompleted = task.status === 'completed';
  const isTaskBusy = busyTaskId === task.id;
  const formattedDate = formatDueDate(task.dueDate);

  return (
    <article className="py-4 px-1 sm:px-2 bg-[var(--bg)]">
      <div className="space-y-3">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-start gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => onToggleExpand(task.id)}
              aria-expanded={isExpanded}
              aria-label={
                isExpanded
                  ? `Recolher subtarefas de ${task.title}`
                  : `Expandir subtarefas de ${task.title}`
              }
              className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:bg-[var(--surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] ${
                subtasks.length > 0
                  ? 'text-[var(--ink-secondary)]'
                  : 'text-[var(--border-strong)]'
              }`}
            >
              {isExpanded ? (
                <CaretDown size={14} weight="bold" aria-hidden="true" />
              ) : (
                <CaretRight size={14} weight="bold" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              disabled={isTaskBusy}
              onClick={() =>
                onStatusChange(task, isCompleted ? 'pending' : 'completed')
              }
              title={
                blockedBySubtasks
                  ? 'Conclua as subtarefas abertas antes de finalizar a tarefa principal'
                  : isCompleted
                    ? 'Reabrir tarefa'
                    : 'Concluir tarefa'
              }
              aria-label={
                isCompleted
                  ? `Reabrir tarefa ${task.title}`
                  : `Concluir tarefa ${task.title}`
              }
              className="mt-0.5 shrink-0 rounded-full text-[var(--muted)] hover:text-[var(--primary)] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              {isCompleted ? (
                <CheckCircle
                  size={20}
                  weight="fill"
                  className="text-[var(--primary)]"
                />
              ) : blockedBySubtasks ? (
                <LockSimple
                  size={20}
                  weight="regular"
                  className="text-[oklch(0.52_0.14_70)]"
                />
              ) : (
                <Circle size={20} weight="regular" />
              )}
            </button>

            <div className="min-w-0 flex-1 space-y-1">
              <h2
                className={`text-[15px] font-semibold leading-snug ${
                  isCompleted
                    ? 'line-through text-[var(--muted)]'
                    : 'text-[var(--ink)]'
                }`}
              >
                {task.title}
              </h2>

              {task.description && (
                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed max-w-[65ch]">
                  {task.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 pt-1">
                <PriorityBadge priority={task.priority} />
                <StatusBadge status={task.status} />

                {formattedDate && (
                  <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--muted)]">
                    <CalendarBlank size={13} weight="regular" aria-hidden="true" />
                    {formattedDate}
                  </span>
                )}

                {progress.total > 0 && (
                  <button
                    type="button"
                    onClick={() => onToggleExpand(task.id)}
                    className="inline-flex items-center gap-2 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded"
                  >
                    <span className="font-mono tabular-nums font-medium">
                      {progress.completed}/{progress.total}
                    </span>
                    <span className="h-1.5 w-14 overflow-hidden rounded-full bg-[var(--border)]">
                      <span
                        className="block h-full bg-[var(--primary)] transition-all"
                        style={{ width: `${progress.percentage}%` }}
                      />
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 pl-14 sm:pl-0 shrink-0">
            <button
              type="button"
              disabled={isTaskBusy}
              onClick={() => onAddSubtask(task)}
              className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface)] hover:text-[var(--ink)] active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] whitespace-nowrap"
            >
              <Plus size={13} weight="bold" aria-hidden="true" />
              <span>Subtarefa</span>
            </button>

            <button
              type="button"
              disabled={isTaskBusy}
              onClick={() => onEditTask(task)}
              aria-label={`Editar tarefa ${task.title}`}
              title="Editar tarefa"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface)] hover:text-[var(--ink)] active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <PencilSimple size={15} weight="regular" aria-hidden="true" />
            </button>

            <button
              type="button"
              disabled={isTaskBusy}
              onClick={() => setConfirmDelete((prev) => !prev)}
              aria-label={`Excluir tarefa ${task.title}`}
              title="Excluir tarefa"
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[oklch(0.96_0.025_25)] hover:text-[oklch(0.45_0.17_25)] active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
            >
              <Trash size={15} weight="regular" aria-hidden="true" />
            </button>
          </div>
        </div>

        {rowError && (
          <div
            role="alert"
            className="ml-8 sm:ml-14 flex items-start gap-2 rounded-lg border border-[oklch(0.84_0.08_70)] bg-[oklch(0.97_0.03_75)] px-3 py-2 text-xs font-medium text-[oklch(0.40_0.11_65)]"
          >
            <WarningCircle size={16} weight="bold" className="mt-0.5 shrink-0" />
            <span>{rowError}</span>
          </div>
        )}

        {confirmDelete && (
          <div className="ml-8 sm:ml-14 flex flex-col gap-2 rounded-lg border border-[oklch(0.86_0.08_25)] bg-[oklch(0.97_0.02_25)] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-[oklch(0.40_0.15_25)]">
              {subtasks.length > 0
                ? `Esta tarefa possui ${subtasks.length} subtarefa(s). Excluir removerá tudo em cascata.`
                : 'Confirmar exclusão desta tarefa?'}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isTaskBusy}
                onClick={() => setConfirmDelete(false)}
                className="rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface)]"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={isTaskBusy}
                onClick={async () => {
                  await onDeleteTask(task);
                  setConfirmDelete(false);
                }}
                className="rounded-md bg-[oklch(0.48_0.18_25)] px-2.5 py-1 text-xs font-medium text-white hover:bg-[oklch(0.42_0.18_25)] disabled:opacity-50"
              >
                {isTaskBusy ? 'Excluindo...' : 'Confirmar exclusão'}
              </button>
            </div>
          </div>
        )}

        {isExpanded && (
          <div className="ml-8 sm:ml-14 rounded-lg bg-[var(--surface)] border border-[var(--border)] divide-y divide-[var(--border)]">
            {subtasks.length > 0 ? (
              subtasks.map((subtask) => (
                <SubtaskItem
                  key={subtask.id}
                  subtask={subtask}
                  isBusy={busyTaskId === subtask.id}
                  onStatusChange={onStatusChange}
                  onEdit={(sub) => onEditTask(sub, task.title)}
                  onDelete={onDeleteTask}
                />
              ))
            ) : (
              <div className="py-3 px-4 flex items-center justify-between gap-3">
                <p className="text-xs text-[var(--muted)]">
                  Nenhuma subtarefa vinculada ainda.
                </p>
                <button
                  type="button"
                  onClick={() => onAddSubtask(task)}
                  className="text-xs font-semibold text-[var(--primary-ink)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded"
                >
                  Adicionar subtarefa
                </button>
              </div>
            )}
          </div>
        )}

        {inlineComposer && (
          <div className="ml-0 sm:ml-14 pt-1">{inlineComposer}</div>
        )}
      </div>
    </article>
  );
}
