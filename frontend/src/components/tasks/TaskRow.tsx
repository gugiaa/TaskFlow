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
import { useState } from 'react';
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
    <article className="bg-white">
      <div className="p-4 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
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
              className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                subtasks.length > 0 ? 'text-slate-700' : 'text-slate-400'
              }`}
            >
              {isExpanded ? (
                <CaretDown size={15} weight="bold" aria-hidden="true" />
              ) : (
                <CaretRight size={15} weight="bold" aria-hidden="true" />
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
              className="mt-0.5 shrink-0 rounded-md text-slate-600 hover:text-blue-700 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              {isCompleted ? (
                <CheckCircle size={20} weight="fill" className="text-emerald-700" />
              ) : blockedBySubtasks ? (
                <LockSimple size={20} weight="regular" className="text-amber-700" />
              ) : (
                <Circle size={20} weight="regular" />
              )}
            </button>

            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  className={`text-sm sm:text-base font-semibold leading-snug ${
                    isCompleted ? 'line-through text-slate-500' : 'text-slate-900'
                  }`}
                >
                  {task.title}
                </h2>
              </div>

              {task.description && (
                <p className="text-sm text-slate-600 leading-relaxed max-w-[65ch]">
                  {task.description}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <PriorityBadge priority={task.priority} />
                <StatusBadge status={task.status} />

                {formattedDate && (
                  <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-mono text-slate-700">
                    <CalendarBlank size={13} weight="regular" aria-hidden="true" />
                    {formattedDate}
                  </span>
                )}

                {progress.total > 0 && (
                  <button
                    type="button"
                    onClick={() => onToggleExpand(task.id)}
                    className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
                  >
                    <span className="font-mono tabular-nums font-medium">
                      {progress.completed}/{progress.total}
                    </span>
                    <span>subtarefas</span>
                    <span className="h-1.5 w-12 overflow-hidden rounded-full bg-slate-200">
                      <span
                        className="block h-full bg-blue-700 transition-all"
                        style={{ width: `${progress.percentage}%` }}
                      />
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pl-8 sm:pl-0 shrink-0">
            <button
              type="button"
              disabled={isTaskBusy}
              onClick={() => onAddSubtask(task)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap"
            >
              <Plus size={14} weight="bold" aria-hidden="true" />
              <span>Subtarefa</span>
            </button>

            <button
              type="button"
              disabled={isTaskBusy}
              onClick={() => onEditTask(task)}
              aria-label={`Editar tarefa ${task.title}`}
              title="Editar tarefa"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <PencilSimple size={15} weight="regular" aria-hidden="true" />
            </button>

            <button
              type="button"
              disabled={isTaskBusy}
              onClick={() => setConfirmDelete((prev) => !prev)}
              aria-label={`Excluir tarefa ${task.title}`}
              title="Excluir tarefa"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-rose-700 hover:bg-rose-50 active:scale-[0.98] disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <Trash size={15} weight="regular" aria-hidden="true" />
            </button>
          </div>
        </div>

        {rowError && (
          <div
            role="alert"
            className="ml-8 flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900"
          >
            <WarningCircle size={16} weight="bold" className="mt-0.5 shrink-0" />
            <span>{rowError}</span>
          </div>
        )}

        {confirmDelete && (
          <div className="ml-8 flex flex-col gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-rose-900">
              {subtasks.length > 0
                ? `Esta tarefa possui ${subtasks.length} subtarefa(s). Excluir removerá tudo em cascata.`
                : 'Confirmar exclusão desta tarefa?'}
            </p>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                disabled={isTaskBusy}
                onClick={() => setConfirmDelete(false)}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:bg-slate-100"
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
                className="rounded-md bg-rose-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-rose-800 disabled:opacity-50"
              >
                {isTaskBusy ? 'Excluindo...' : 'Confirmar exclusão'}
              </button>
            </div>
          </div>
        )}
      </div>

      {isExpanded && (
        <div className="border-t border-slate-200 divide-y divide-slate-200">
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
            <div className="bg-slate-50/70 py-3 px-4 sm:pl-11 flex items-center justify-between gap-3">
              <p className="text-xs text-slate-600">
                Nenhuma subtarefa vinculada ainda.
              </p>
              <button
                type="button"
                onClick={() => onAddSubtask(task)}
                className="text-xs font-medium text-blue-700 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 rounded"
              >
                Adicionar subtarefa
              </button>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
