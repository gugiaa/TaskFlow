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
  const [formMode, setFormMode] = useState<TaskFormMode>({ type: 'create-root' });

  const formPanelRef = useRef<HTMLDivElement>(null);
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

  function focusForm() {
    if (window.innerWidth < 1024) {
      formPanelRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }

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
    setFormMode({ type: 'create-root' });
    await fetchTasks(filters);
  }

  async function handleUpdateTask(id: string, payload: UpdateTaskPayload) {
    await taskService.update(id, payload);
    setFormMode({ type: 'create-root' });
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
        formMode.type === 'edit' &&
        (formMode.task.id === task.id || formMode.task.parentId === task.id)
      ) {
        setFormMode({ type: 'create-root' });
      }
      if (
        formMode.type === 'create-subtask' &&
        formMode.parentTask.id === task.id
      ) {
        setFormMode({ type: 'create-root' });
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

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900">
              Minhas tarefas
            </h1>
            <p className="mt-1 text-sm text-slate-600 font-mono tabular-nums">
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
            onClick={() => {
              setFormMode({ type: 'create-root' });
              focusForm();
            }}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap"
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            <span>Nova tarefa</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-8 space-y-4 min-w-0">
            <TaskFilters filters={filters} onChange={handleFiltersChange} />

            {loadError && (
              <div
                role="alert"
                className="flex flex-col gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-start gap-2.5 text-sm text-rose-900">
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
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-medium text-rose-900 hover:bg-rose-100 whitespace-nowrap"
                >
                  <ArrowsClockwise size={14} weight="bold" aria-hidden="true" />
                  <span>Tentar novamente</span>
                </button>
              </div>
            )}

            {isLoading ? (
              <TaskSkeleton />
            ) : tasks.length === 0 ? (
              <div className="rounded-lg border border-slate-200 bg-white px-6 py-12 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-600">
                  <ClipboardText size={22} weight="regular" aria-hidden="true" />
                </div>
                <h2 className="mt-4 text-base font-semibold text-slate-900">
                  {hasActiveFilters
                    ? 'Nenhuma tarefa corresponde aos filtros'
                    : 'Nenhuma tarefa cadastrada ainda'}
                </h2>
                <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
                  {hasActiveFilters
                    ? 'Ajuste a busca, prioridade ou status para visualizar outras tarefas.'
                    : 'Use o formulário ao lado para criar sua primeira tarefa com prioridade e depois dividi-la em subtarefas.'}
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
                    className="mt-4 inline-flex items-center rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
                  >
                    Limpar filtros
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-hidden rounded-lg border border-slate-200 bg-white divide-y divide-slate-200">
                {tasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    isExpanded={expandedIds.has(task.id)}
                    busyTaskId={busyTaskId}
                    rowError={rowErrors[task.id] ?? null}
                    onToggleExpand={handleToggleExpand}
                    onStatusChange={handleStatusChange}
                    onAddSubtask={(parent) => {
                      setExpandedIds((prev) => new Set(prev).add(parent.id));
                      setFormMode({ type: 'create-subtask', parentTask: parent });
                      focusForm();
                    }}
                    onEditTask={(targetTask, parentTitle) => {
                      setFormMode({
                        type: 'edit',
                        task: targetTask,
                        parentTitle,
                      });
                      focusForm();
                    }}
                    onDeleteTask={handleDeleteTask}
                  />
                ))}
              </div>
            )}
          </div>

          <div
            ref={formPanelRef}
            className="lg:col-span-4 lg:sticky lg:top-22"
          >
            <TaskFormPanel
              key={getFormKey(formMode)}
              mode={formMode}
              onCancelMode={() => setFormMode({ type: 'create-root' })}
              onCreate={handleCreateTask}
              onUpdate={handleUpdateTask}
            />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
