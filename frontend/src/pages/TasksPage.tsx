import {
  ArrowsClockwise,
  ClipboardText,
  Plus,
  WarningCircle,
} from '@phosphor-icons/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { TaskFilters } from '../components/tasks/TaskFilters';
import {
  TaskFormPanel,
  type TaskFormMode,
} from '../components/tasks/TaskFormPanel';
import { TaskRow } from '../components/tasks/TaskRow';
import { TaskSkeleton } from '../components/ui/TaskSkeleton';
import { ApiRequestError } from '../services/apiClient';
import { taskService } from '../services/taskService';
import type {
  CreateTaskPayload,
  Task,
  TaskFilters as TaskFiltersValue,
  TaskStatus,
  UpdateTaskPayload,
} from '../types/task';

type ComposerState = { type: 'closed' } | TaskFormMode;

function getFormKey(mode: TaskFormMode): string {
  if (mode.type === 'create-root') return 'create-root';
  if (mode.type === 'create-subtask') return `create-subtask-${mode.parentTask.id}`;
  return `edit-${mode.task.id}-${mode.task.updatedAt}`;
}

export function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filters, setFilters] = useState<TaskFiltersValue>({
    status: 'all',
    priority: 'all',
    search: '',
  });
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [busyTaskId, setBusyTaskId] = useState<string | null>(null);
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [composerState, setComposerState] = useState<ComposerState>({
    type: 'closed',
  });

  const initializedExpandedRef = useRef(false);

  const fetchTasks = useCallback(async (activeFilters: TaskFiltersValue) => {
    const res = await taskService.list(activeFilters);
    setTasks(res.tasks);

    if (!initializedExpandedRef.current) {
      const withChildren = res.tasks
        .filter((t) => (t.subtasks?.length ?? 0) > 0)
        .map((t) => t.id);
      setExpandedIds(new Set(withChildren));
      initializedExpandedRef.current = true;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    taskService
      .list(filters)
      .then((res) => {
        if (cancelled) return;
        setTasks(res.tasks);
        setLoadError(null);
        if (!initializedExpandedRef.current) {
          const withChildren = res.tasks
            .filter((t) => (t.subtasks?.length ?? 0) > 0)
            .map((t) => t.id);
          setExpandedIds(new Set(withChildren));
          initializedExpandedRef.current = true;
        }
      })
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiRequestError) {
          setLoadError(err.message);
        } else {
          setLoadError('Erro ao carregar tarefas. Verifique se a API está ativa.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [filters]);

  function handleFiltersChange(next: TaskFiltersValue) {
    setIsLoading(true);
    setLoadError(null);
    setFilters(next);
  }

  async function handleRetry() {
    setIsLoading(true);
    setLoadError(null);
    try {
      await fetchTasks(filters);
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setLoadError(err.message);
      } else {
        setLoadError('Erro ao carregar tarefas. Verifique se a API está ativa.');
      }
    } finally {
      setIsLoading(false);
    }
  }

  const summary = useMemo(() => {
    const totalParents = tasks.length;
    const totalSubtasks = tasks.reduce(
      (acc, task) => acc + (task.subtasks?.length ?? 0),
      0,
    );
    const completedParents = tasks.filter(
      (task) => task.status === 'completed',
    ).length;

    return { totalParents, totalSubtasks, completedParents };
  }, [tasks]);

  const hasActiveFilters =
    Boolean(filters.search?.trim()) ||
    (filters.status !== undefined && filters.status !== 'all') ||
    (filters.priority !== undefined && filters.priority !== 'all');

  function handleToggleExpand(taskId: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(taskId)) {
        next.delete(taskId);
      } else {
        next.add(taskId);
      }
      return next;
    });
  }

  async function handleStatusChange(task: Task, nextStatus: TaskStatus) {
    const parentErrorKey = task.parentId ?? task.id;
    setRowErrors((prev) => {
      const copy = { ...prev };
      delete copy[parentErrorKey];
      return copy;
    });
    setBusyTaskId(task.id);

    try {
      await taskService.update(task.id, { status: nextStatus });
      await fetchTasks(filters);
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Não foi possível atualizar o status.';
      setRowErrors((prev) => ({
        ...prev,
        [parentErrorKey]: message,
      }));
    } finally {
      setBusyTaskId(null);
    }
  }

  async function handleCreateTask(payload: CreateTaskPayload) {
    const created = await taskService.create(payload);
    if (created.task.parentId) {
      const targetParentId = created.task.parentId;
      setExpandedIds((prev) => new Set(prev).add(targetParentId));
    }
    setComposerState({ type: 'closed' });
    await fetchTasks(filters);
  }

  async function handleUpdateTask(id: string, payload: UpdateTaskPayload) {
    await taskService.update(id, payload);
    setComposerState({ type: 'closed' });
    await fetchTasks(filters);
  }

  async function handleDeleteTask(task: Task) {
    const errorKey = task.parentId ?? task.id;
    setBusyTaskId(task.id);
    setRowErrors((prev) => {
      const copy = { ...prev };
      delete copy[errorKey];
      return copy;
    });

    try {
      await taskService.remove(task.id);
      if (
        composerState.type === 'edit' &&
        (composerState.task.id === task.id ||
          composerState.task.parentId === task.id)
      ) {
        setComposerState({ type: 'closed' });
      }
      if (
        composerState.type === 'create-subtask' &&
        composerState.parentTask.id === task.id
      ) {
        setComposerState({ type: 'closed' });
      }
      await fetchTasks(filters);
    } catch (err) {
      const message =
        err instanceof ApiRequestError
          ? err.message
          : 'Não foi possível excluir a tarefa.';
      setRowErrors((prev) => ({ ...prev, [errorKey]: message }));
    } finally {
      setBusyTaskId(null);
    }
  }

  function getInlineComposerForRow(parentTask: Task) {
    if (
      composerState.type === 'create-subtask' &&
      composerState.parentTask.id === parentTask.id
    ) {
      return (
        <TaskFormPanel
          key={getFormKey(composerState)}
          mode={composerState}
          onCancelMode={() => setComposerState({ type: 'closed' })}
          onCreate={handleCreateTask}
          onUpdate={handleUpdateTask}
        />
      );
    }

    if (
      composerState.type === 'edit' &&
      (composerState.task.id === parentTask.id ||
        composerState.task.parentId === parentTask.id)
    ) {
      return (
        <TaskFormPanel
          key={getFormKey(composerState)}
          mode={composerState}
          onCancelMode={() => setComposerState({ type: 'closed' })}
          onCreate={handleCreateTask}
          onUpdate={handleUpdateTask}
        />
      );
    }

    return undefined;
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink)]">
              Minhas tarefas
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[var(--muted)] font-mono tabular-nums">
              {summary.totalParents}{' '}
              {summary.totalParents === 1 ? 'principal' : 'principais'} ·{' '}
              {summary.totalSubtasks}{' '}
              {summary.totalSubtasks === 1 ? 'subtarefa' : 'subtarefas'} ·{' '}
              {summary.completedParents}{' '}
              {summary.completedParents === 1 ? 'concluída' : 'concluídas'}
            </p>
          </div>

          <button
            type="button"
            onClick={() =>
              setComposerState((prev) =>
                prev.type === 'create-root'
                  ? { type: 'closed' }
                  : { type: 'create-root' },
              )
            }
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            <span>Nova tarefa</span>
          </button>
        </div>

        <TaskFilters filters={filters} onChange={handleFiltersChange} />

        {composerState.type === 'create-root' && (
          <TaskFormPanel
            key={getFormKey(composerState)}
            mode={composerState}
            onCancelMode={() => setComposerState({ type: 'closed' })}
            onCreate={handleCreateTask}
            onUpdate={handleUpdateTask}
          />
        )}

        {loadError && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-lg border border-[oklch(0.86_0.08_25)] bg-[oklch(0.97_0.02_25)] p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="flex items-start gap-2.5 text-sm text-[oklch(0.40_0.15_25)]">
              <WarningCircle
                size={18}
                weight="bold"
                className="mt-0.5 shrink-0"
              />
              <span>{loadError}</span>
            </div>
            <button
              type="button"
              onClick={() => void handleRetry()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[oklch(0.82_0.08_25)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium text-[oklch(0.40_0.15_25)] hover:bg-[var(--surface)] whitespace-nowrap"
            >
              <ArrowsClockwise size={14} weight="bold" aria-hidden="true" />
              <span>Tentar novamente</span>
            </button>
          </div>
        )}

        {isLoading ? (
          <TaskSkeleton />
        ) : tasks.length === 0 ? (
          <div className="border-t border-b border-[var(--border)] px-6 py-14 text-center">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--surface)] text-[var(--ink-secondary)]">
              <ClipboardText size={22} weight="regular" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-[var(--ink)]">
              {hasActiveFilters
                ? 'Nenhuma tarefa corresponde aos filtros'
                : 'Nenhuma tarefa cadastrada ainda'}
            </h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-[var(--muted)]">
              {hasActiveFilters
                ? 'Ajuste a busca, prioridade ou aba de status para visualizar outras tarefas.'
                : 'Clique em "Nova tarefa" acima para cadastrar sua primeira tarefa com prioridade.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() =>
                  handleFiltersChange({
                    status: 'all',
                    priority: 'all',
                    search: '',
                  })
                }
                className="mt-4 inline-flex items-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] hover:bg-[var(--surface)]"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="border-t border-b border-[var(--border)] divide-y divide-[var(--border)]">
            {tasks.map((task) => (
              <TaskRow
                key={task.id}
                task={task}
                isExpanded={expandedIds.has(task.id)}
                busyTaskId={busyTaskId}
                rowError={rowErrors[task.id] ?? null}
                inlineComposer={getInlineComposerForRow(task)}
                onToggleExpand={handleToggleExpand}
                onStatusChange={handleStatusChange}
                onAddSubtask={(parent) => {
                  setExpandedIds((prev) => new Set(prev).add(parent.id));
                  setComposerState({ type: 'create-subtask', parentTask: parent });
                }}
                onEditTask={(targetTask, parentTitle) => {
                  setComposerState({
                    type: 'edit',
                    task: targetTask,
                    parentTitle,
                  });
                }}
                onDeleteTask={handleDeleteTask}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
