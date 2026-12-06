import {
  CheckSquareOffset,
  ClipboardText,
  MagnifyingGlass,
  Plus,
  SignOut,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import { useEffect, useRef, useState } from 'react';
import { api, API_URL, type Status, type Task, type User } from './api';
import { TaskForm } from './TaskForm';
import { TaskRow } from './TaskRow';

const TABS = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendentes' },
  { value: 'in_progress', label: 'Em andamento' },
  { value: 'completed', label: 'Concluídas' },
];

type FormState =
  | { type: 'closed' }
  | { type: 'root' }
  | { type: 'sub'; parent: Task }
  | { type: 'edit'; task: Task; parentTitle?: string };

export function TasksPage({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [form, setForm] = useState<FormState>({ type: 'closed' });
  const autoExpanded = useRef(false); // Evita reabrir tarefas já recolhidas ao recarregar

  async function reload(next = { status, priority, search }) {
    const res = await api.listTasks(next);
    setTasks(res.tasks);
    if (!autoExpanded.current) {
      setExpandedIds(new Set(res.tasks.filter((t) => (t.subtasks?.length ?? 0) > 0).map((t) => t.id)));
      autoExpanded.current = true;
    }
  }

  // Recarrega da API sempre que mudar aba de status, prioridade ou busca
  useEffect(() => {
    let cancelled = false;
    api
      .listTasks({ status, priority, search })
      .then((res) => {
        if (cancelled) return;
        setTasks(res.tasks);
        setLoadError('');
        if (!autoExpanded.current) {
          setExpandedIds(new Set(res.tasks.filter((t) => (t.subtasks?.length ?? 0) > 0).map((t) => t.id)));
          autoExpanded.current = true;
        }
      })
      .catch((err) => !cancelled && setLoadError((err as Error).message || 'Erro ao carregar tarefas.'))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [status, priority, search]);

  async function handleStatusChange(task: Task, nextStatus: Status) {
    // Se falhar em subtarefa ou pai (ex.: erro 409), exibe o alerta na linha da tarefa pai
    const key = task.parentId ?? task.id;
    setRowErrors((prev) => ({ ...prev, [key]: '' }));
    try {
      await api.updateTask(task.id, { status: nextStatus });
      await reload();
    } catch (err) {
      setRowErrors((prev) => ({ ...prev, [key]: (err as Error).message }));
    }
  }

  async function handleSave(data: Partial<Task>, editId?: string) {
    if (editId) {
      await api.updateTask(editId, data);
    } else {
      const created = await api.createTask(data);
      // Já expande a tarefa pai para mostrar a nova subtarefa criada
      if (created.task.parentId) setExpandedIds((prev) => new Set(prev).add(created.task.parentId!));
    }
    setForm({ type: 'closed' });
    await reload();
  }

  async function handleDelete(task: Task) {
    await api.deleteTask(task.id);
    setForm({ type: 'closed' });
    await reload();
  }

  function clearFilters() {
    setLoading(true);
    setStatus('all');
    setPriority('all');
    setSearch('');
  }

  const totalSubtasks = tasks.reduce((acc, t) => acc + (t.subtasks?.length ?? 0), 0);
  const doneParents = tasks.filter((t) => t.status === 'completed').length;
  const hasFilters = status !== 'all' || priority !== 'all' || Boolean(search.trim());

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <header className="sticky top-0 z-20 h-14 border-b border-[var(--border)] bg-[var(--bg)]">
        <div className="mx-auto flex h-full max-w-4xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--primary)] text-white">
              <CheckSquareOffset size={16} weight="bold" aria-hidden="true" />
            </div>
            <span className="text-sm font-semibold tracking-tight">TaskFlow</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-xs text-[var(--muted)]">{user.name}</span>
            <button type="button" onClick={onLogout} className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface)]">
              <SignOut size={15} aria-hidden="true" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight">Minhas tarefas</h1>
            <p className="mt-1 text-xs sm:text-sm text-[var(--muted)] font-mono tabular-nums">
              {tasks.length} {tasks.length === 1 ? 'principal' : 'principais'} · {totalSubtasks} {totalSubtasks === 1 ? 'subtarefa' : 'subtarefas'} · {doneParents} {doneParents === 1 ? 'concluída' : 'concluídas'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setForm((f) => (f.type === 'root' ? { type: 'closed' } : { type: 'root' }))}
            className="btn-primary"
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            <span>Nova tarefa</span>
          </button>
        </div>

        <section aria-label="Filtros de tarefas" className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div role="group" aria-label="Filtrar por status" className="inline-flex flex-wrap gap-1 rounded-lg bg-[var(--surface)] p-1 border border-[var(--border)]">
            {TABS.map((tab) => (
              <button
                key={tab.value}
                type="button"
                aria-pressed={status === tab.value}
                onClick={() => { setLoading(true); setStatus(tab.value); }}
                className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap ${
                  status === tab.value ? 'bg-[var(--bg)] text-[var(--ink)] shadow-xs border border-[var(--border)]' : 'text-[var(--ink-secondary)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-end gap-2.5">
            <div className="flex flex-col gap-1 flex-1 min-w-[190px] sm:w-56">
              <label htmlFor="filter-search" className="text-xs font-medium text-[var(--muted)]">Buscar</label>
              <div className="relative">
                <MagnifyingGlass size={15} aria-hidden="true" className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                <input
                  id="filter-search"
                  type="search"
                  value={search}
                  onChange={(e) => { setLoading(true); setSearch(e.target.value); }}
                  placeholder="Título ou subtarefa..."
                  className="input h-9 pl-8 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1 w-32">
              <label htmlFor="filter-priority" className="text-xs font-medium text-[var(--muted)]">Prioridade</label>
              <select
                id="filter-priority"
                value={priority}
                onChange={(e) => { setLoading(true); setPriority(e.target.value); }}
                className="input h-9 text-xs"
              >
                <option value="all">Todas</option>
                <option value="high">Alta</option>
                <option value="medium">Média</option>
                <option value="low">Baixa</option>
              </select>
            </div>

            {hasFilters && (
              <button type="button" onClick={clearFilters} className="inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface)]">
                <X size={14} weight="bold" aria-hidden="true" />
                <span>Limpar</span>
              </button>
            )}
          </div>
        </section>

        {form.type === 'root' && (
          <TaskForm key="root" onCancel={() => setForm({ type: 'closed' })} onSave={handleSave} />
        )}

        {loadError && (
          <div role="alert" className="flex items-center justify-between gap-3 rounded-lg border border-[oklch(0.86_0.08_25)] bg-[oklch(0.97_0.02_25)] p-4 text-sm text-[oklch(0.40_0.15_25)]">
            <span className="flex items-center gap-2"><WarningCircle size={18} weight="bold" />{loadError}</span>
            <button type="button" onClick={() => { setLoading(true); void reload().finally(() => setLoading(false)); }} className="rounded-lg border border-[oklch(0.82_0.08_25)] bg-[var(--bg)] px-3 py-1.5 text-xs font-medium">
              Tentar novamente
            </button>
          </div>
        )}

        {loading ? (
          <div aria-label="Carregando tarefas" className="border-t border-b border-[var(--border)] divide-y divide-[var(--border)]">
            {[1, 2, 3].map((n) => (
              <div key={n} className="py-4 px-2 animate-pulse space-y-2.5">
                <div className="h-4 w-2/3 max-w-sm rounded bg-[var(--surface-hover)]" />
                <div className="h-3 w-48 rounded bg-[var(--surface)]" />
              </div>
            ))}
          </div>
        ) : tasks.length === 0 ? (
          <div className="border-t border-b border-[var(--border)] px-6 py-14 text-center">
            <ClipboardText size={24} className="mx-auto text-[var(--ink-secondary)]" aria-hidden="true" />
            <h2 className="mt-3 text-base font-semibold">
              {hasFilters ? 'Nenhuma tarefa corresponde aos filtros' : 'Nenhuma tarefa cadastrada ainda'}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {hasFilters ? 'Ajuste a busca, prioridade ou aba de status.' : 'Clique em "Nova tarefa" acima para cadastrar sua primeira tarefa.'}
            </p>
            {hasFilters && (
              <button type="button" onClick={clearFilters} className="mt-4 rounded-lg border border-[var(--border-strong)] px-3.5 py-2 text-xs font-medium hover:bg-[var(--surface)]">
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="border-t border-b border-[var(--border)] divide-y divide-[var(--border)]">
            {tasks.map((task) => {
              const inlineEdit = form.type === 'edit' && (form.task.id === task.id || form.task.parentId === task.id);
              const inlineSub = form.type === 'sub' && form.parent.id === task.id;
              return (
                <TaskRow
                  key={task.id}
                  task={task}
                  expanded={expandedIds.has(task.id)}
                  error={rowErrors[task.id]}
                  composer={
                    inlineSub ? (
                      <TaskForm key={`sub-${task.id}`} parent={task} onCancel={() => setForm({ type: 'closed' })} onSave={handleSave} />
                    ) : inlineEdit ? (
                      <TaskForm key={`edit-${form.task.id}`} task={form.task} parentTitle={form.parentTitle} onCancel={() => setForm({ type: 'closed' })} onSave={handleSave} />
                    ) : undefined
                  }
                  onToggleExpand={() =>
                    setExpandedIds((prev) => {
                      const next = new Set(prev);
                      if (next.has(task.id)) next.delete(task.id);
                      else next.add(task.id);
                      return next;
                    })
                  }
                  onStatusChange={handleStatusChange}
                  onAddSubtask={() => {
                    setExpandedIds((prev) => new Set(prev).add(task.id));
                    setForm({ type: 'sub', parent: task });
                  }}
                  onEdit={(target, parentTitle) => setForm({ type: 'edit', task: target, parentTitle })}
                  onDelete={handleDelete}
                />
              );
            })}
          </div>
        )}
      </main>

      <footer className="mx-auto w-full max-w-4xl px-4 py-4 sm:px-6 border-t border-[var(--border)] flex flex-wrap justify-between gap-2 text-xs text-[var(--muted)]">
        <span>TaskFlow · WEB 2</span>
        <span className="font-mono">API: {API_URL}</span>
      </footer>
    </div>
  );
}
