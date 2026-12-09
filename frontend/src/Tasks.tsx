import {
  ArrowBendDownRight, CalendarBlank, CaretDown, CaretRight, CheckCircle,
  CheckSquareOffset, Circle, LockSimple, MagnifyingGlass, PencilSimple,
  Plus, SignOut, Trash, WarningCircle, X,
} from '@phosphor-icons/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { api, API_URL, type Priority, type Status, type Task, type User } from './api';

const TABS = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendentes' },
  { value: 'in_progress', label: 'Em andamento' },
  { value: 'completed', label: 'Concluídas' },
];

const PRIORITY: Record<Priority, { label: string; dot: string; text: string }> = {
  high: { label: 'Alta', dot: 'bg-[oklch(0.52_0.19_25)]', text: 'text-[oklch(0.45_0.17_25)]' },
  medium: { label: 'Média', dot: 'bg-[oklch(0.62_0.15_70)]', text: 'text-[oklch(0.46_0.12_65)]' },
  low: { label: 'Baixa', dot: 'bg-[oklch(0.62_0.015_145)]', text: 'text-[var(--ink-secondary)]' },
};

const STATUS: Record<Status, { label: string; pill: string }> = {
  pending: { label: 'Pendente', pill: 'bg-[var(--surface)] text-[var(--ink-secondary)]' },
  in_progress: { label: 'Em andamento', pill: 'bg-[oklch(0.94_0.03_235)] text-[oklch(0.38_0.12_235)]' },
  completed: { label: 'Concluída', pill: 'bg-[var(--primary-soft)] text-[var(--primary-ink)]' },
};

type FormMode = { type: 'closed' } | { type: 'root' } | { type: 'sub'; parent: Task } | { type: 'edit'; task: Task };

export function TasksPage({ user, onLogout }: { user: User; onLogout: () => void }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [status, setStatus] = useState('all');
  const [priority, setPriority] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [form, setForm] = useState<FormMode>({ type: 'closed' });
  const autoExpanded = useRef(false);

  async function reload(f = { status, priority, search }) {
    const res = await api.listTasks(f);
    setTasks(res.tasks);
    if (!autoExpanded.current) {
      setExpanded(new Set(res.tasks.filter((t) => t.subtasks?.length).map((t) => t.id)));
      autoExpanded.current = true;
    }
  }

  // Recarrega lista da API sempre que mudar status, prioridade ou busca
  useEffect(() => {
    let cancel = false;
    api.listTasks({ status, priority, search })
      .then((res) => {
        if (cancel) return;
        setTasks(res.tasks);
        setLoadError('');
        if (!autoExpanded.current) {
          setExpanded(new Set(res.tasks.filter((t) => t.subtasks?.length).map((t) => t.id)));
          autoExpanded.current = true;
        }
      })
      .catch((err) => !cancel && setLoadError((err as Error).message || 'Erro ao carregar tarefas.'))
      .finally(() => !cancel && setLoading(false));
    return () => { cancel = true; };
  }, [status, priority, search]);

  // Atualiza status; se a API devolver 409 (pai com subtarefas abertas), mostra aviso na linha
  async function toggleStatus(task: Task, nextStatus: Status) {
    const key = task.parentId ?? task.id;
    setRowErrors((p) => ({ ...p, [key]: '' }));
    try {
      await api.updateTask(task.id, { status: nextStatus });
      await reload();
    } catch (err) {
      setRowErrors((p) => ({ ...p, [key]: (err as Error).message }));
    }
  }

  // Cria ou edita tarefa/subtarefa e reabre a lista atualizada
  async function saveTask(data: Partial<Task>, editId?: string) {
    if (editId) await api.updateTask(editId, data);
    else {
      const res = await api.createTask(data);
      if (res.task.parentId) setExpanded((p) => new Set(p).add(res.task.parentId!));
    }
    setForm({ type: 'closed' });
    await reload();
  }

  // Confirma exclusão (se for pai, a API apaga as subtarefas em cascata)
  async function removeTask(task: Task) {
    const msg = task.subtasks?.length ? `Excluir "${task.title}" e suas ${task.subtasks.length} subtarefa(s) em cascata?` : `Excluir "${task.title}"?`;
    if (!window.confirm(msg)) return;
    await api.deleteTask(task.id);
    setForm({ type: 'closed' });
    await reload();
  }

  const totalSubtasks = tasks.reduce((acc, t) => acc + (t.subtasks?.length ?? 0), 0);
  const doneParents = tasks.filter((t) => t.status === 'completed').length;

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg)]">
      <header className="sticky top-0 z-20 h-14 border-b border-[var(--border)] bg-[var(--bg)]">
        <div className="mx-auto flex h-full max-w-4xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--primary)] text-white"><CheckSquareOffset size={16} weight="bold" /></span>
            <span>TaskFlow</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-xs text-[var(--muted)]">{user.name}</span>
            {/* Botão Sair (limpa o token e volta para o login) */}
            <button type="button" onClick={onLogout} className="btn-ghost"><SignOut size={15} /><span>Sair</span></button>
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
          {/* Botão + Nova tarefa (abre o formulário no topo da lista) */}
          <button type="button" onClick={() => setForm((f) => (f.type === 'root' ? { type: 'closed' } : { type: 'root' }))} className="btn">
            <Plus size={16} weight="bold" /><span>Nova tarefa</span>
          </button>
        </div>

        {/* Barra de filtros: abas de status, input de busca e select de prioridade */}
        <section className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="inline-flex flex-wrap gap-1 rounded-lg bg-[var(--surface)] p-1 border border-[var(--border)]">
            {TABS.map((t) => (
              <button key={t.value} type="button" onClick={() => { setLoading(true); setStatus(t.value); }} className={`rounded-md px-3 py-1.5 text-xs font-medium ${status === t.value ? 'bg-[var(--bg)] text-[var(--ink)] border border-[var(--border)]' : 'text-[var(--ink-secondary)]'}`}>
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-end gap-2.5">
            <div className="flex flex-col gap-1 sm:w-52">
              <label htmlFor="q" className="text-xs font-medium text-[var(--muted)]">Buscar</label>
              <div className="relative">
                <MagnifyingGlass size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]" />
                <input id="q" type="search" value={search} onChange={(e) => { setLoading(true); setSearch(e.target.value); }} placeholder="Título ou subtarefa..." className="input h-9 pl-8 text-xs" />
              </div>
            </div>
            <div className="flex flex-col gap-1 w-32">
              <label htmlFor="p" className="text-xs font-medium text-[var(--muted)]">Prioridade</label>
              <select id="p" value={priority} onChange={(e) => { setLoading(true); setPriority(e.target.value); }} className="input h-9 text-xs">
                <option value="all">Todas</option><option value="high">Alta</option><option value="medium">Média</option><option value="low">Baixa</option>
              </select>
            </div>
            {(status !== 'all' || priority !== 'all' || search) && (
              <button type="button" onClick={() => { setLoading(true); setStatus('all'); setPriority('all'); setSearch(''); }} className="btn-ghost h-9"><X size={14} weight="bold" />Limpar</button>
            )}
          </div>
        </section>

        {/* Formulário inline de Nova tarefa (aberto pelo botão + Nova tarefa) */}
        {form.type === 'root' && <TaskForm key="root" onCancel={() => setForm({ type: 'closed' })} onSave={saveTask} />}
        {loadError && <div role="alert" className="alert-err flex justify-between items-center"><span>{loadError}</span><button type="button" onClick={() => void reload()} className="underline">Tentar novamente</button></div>}

        {loading ? (
          <p className="py-10 text-center text-sm text-[var(--muted)]">Carregando tarefas...</p>
        ) : tasks.length === 0 ? (
          <p className="border-t border-b border-[var(--border)] py-12 text-center text-sm text-[var(--muted)]">Nenhuma tarefa encontrada.</p>
        ) : (
          <div className="border-t border-b border-[var(--border)] divide-y divide-[var(--border)]">
            {tasks.map((task) => {
              const subs = task.subtasks ?? [];
              // Progresso da composição e trava visual enquanto houver subtarefas abertas
              const done = subs.filter((s) => s.status === 'completed').length;
              const pct = subs.length ? Math.round((done / subs.length) * 100) : 0;
              const blocked = task.status !== 'completed' && done < subs.length;
              const isOpen = expanded.has(task.id);
              const inlineEdit = form.type === 'edit' && (form.task.id === task.id || form.task.parentId === task.id);

              return (
                <article key={task.id} className="py-4 px-1 sm:px-2 space-y-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex items-start gap-2.5 flex-1 min-w-0">
                      {/* Seta para expandir/recolher subtarefas */}
                      <button type="button" onClick={() => setExpanded((p) => { const n = new Set(p); if (n.has(task.id)) n.delete(task.id); else n.add(task.id); return n; })} className={`mt-1 ${subs.length ? 'text-[var(--ink-secondary)]' : 'text-[var(--border-strong)]'}`}>
                        {isOpen ? <CaretDown size={14} weight="bold" /> : <CaretRight size={14} weight="bold" />}
                      </button>
                      {/* Bolinha de concluir/reabrir tarefa pai (ou cadeado se houver subtarefa aberta); chama PATCH /tasks/:id */}
                      <button type="button" onClick={() => toggleStatus(task, task.status === 'completed' ? 'pending' : 'completed')} aria-label={`Concluir tarefa ${task.title}`} className="mt-0.5 text-[var(--muted)] hover:text-[var(--primary)]">
                        {task.status === 'completed' ? <CheckCircle size={20} weight="fill" className="text-[var(--primary)]" /> : blocked ? <LockSimple size={20} className="text-[oklch(0.52_0.14_70)]" /> : <Circle size={20} />}
                      </button>
                      <div className="min-w-0 flex-1 space-y-1">
                        <h2 className={`text-[15px] font-semibold ${task.status === 'completed' ? 'line-through text-[var(--muted)]' : ''}`}>{task.title}</h2>
                        {task.description && <p className="text-sm text-[var(--ink-secondary)]">{task.description}</p>}
                        <div className="flex flex-wrap items-center gap-3 pt-0.5">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${PRIORITY[task.priority].text}`}><span className={`h-1.5 w-1.5 rounded-full ${PRIORITY[task.priority].dot}`} />{PRIORITY[task.priority].label}</span>
                          <span className={`rounded-md px-2 py-0.5 text-xs font-medium ${STATUS[task.status].pill}`}>{STATUS[task.status].label}</span>
                          {task.dueDate && <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--muted)]"><CalendarBlank size={13} />{task.dueDate.split('-').reverse().join('/')}</span>}
                          {subs.length > 0 && (
                            <span className="inline-flex items-center gap-2 text-xs font-mono text-[var(--ink-secondary)]">
                              {done}/{subs.length}
                              <span className="h-1.5 w-14 rounded-full bg-[var(--border)] overflow-hidden"><span className="block h-full bg-[var(--primary)]" style={{ width: `${pct}%` }} /></span>
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    {/* Botões da tarefa pai: + Subtarefa, Editar e Excluir */}
                    <div className="flex items-center gap-1 pl-12 sm:pl-0 shrink-0">
                      <button type="button" onClick={() => { setExpanded((p) => new Set(p).add(task.id)); setForm({ type: 'sub', parent: task }); }} className="btn-ghost"><Plus size={13} weight="bold" />Subtarefa</button>
                      <button type="button" onClick={() => setForm({ type: 'edit', task })} aria-label={`Editar ${task.title}`} className="btn-ghost"><PencilSimple size={15} /></button>
                      <button type="button" onClick={() => removeTask(task)} aria-label={`Excluir ${task.title}`} className="btn-ghost hover:text-[oklch(0.45_0.17_25)]"><Trash size={15} /></button>
                    </div>
                  </div>

                  {rowErrors[task.id] && (
                    <div role="alert" className="ml-8 sm:ml-14 alert-warn flex items-center gap-2"><WarningCircle size={16} weight="bold" />{rowErrors[task.id]}</div>
                  )}

                  {isOpen && subs.length > 0 && (
                    <div className="ml-8 sm:ml-14 rounded-lg bg-[var(--surface)] border border-[var(--border)] divide-y divide-[var(--border)]">
                      {subs.map((sub) => (
                        <div key={sub.id} className="py-2.5 px-3 sm:px-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                          <div className="flex items-start gap-2 min-w-0 flex-1">
                            <ArrowBendDownRight size={14} className="mt-1 shrink-0 text-[var(--muted)]" />
                            {/* Bolinha verde de concluir/reabrir subtarefa; chama PATCH /tasks/:id */}
                            <button type="button" onClick={() => toggleStatus(sub, sub.status === 'completed' ? 'pending' : 'completed')} className="mt-0.5 text-[var(--muted)] hover:text-[var(--primary)]">
                              {sub.status === 'completed' ? <CheckCircle size={18} weight="fill" className="text-[var(--primary)]" /> : <Circle size={18} />}
                            </button>
                            <div className="min-w-0">
                              <p className={`text-sm font-medium ${sub.status === 'completed' ? 'line-through text-[var(--muted)]' : ''}`}>{sub.title}</p>
                              <span className={`inline-flex items-center gap-1.5 text-xs ${PRIORITY[sub.priority].text}`}><span className={`h-1.5 w-1.5 rounded-full ${PRIORITY[sub.priority].dot}`} />{PRIORITY[sub.priority].label}</span>
                            </div>
                          </div>
                          {/* Select de status e botões Editar/Excluir da subtarefa */}
                          <div className="flex items-center gap-1.5 pl-10 sm:pl-0">
                            <select value={sub.status} onChange={(e) => toggleStatus(sub, e.target.value as Status)} className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs">
                              <option value="pending">Pendente</option><option value="in_progress">Em andamento</option><option value="completed">Concluída</option>
                            </select>
                            <button type="button" onClick={() => setForm({ type: 'edit', task: sub })} className="btn-ghost"><PencilSimple size={14} /></button>
                            <button type="button" onClick={() => removeTask(sub)} className="btn-ghost hover:text-[oklch(0.45_0.17_25)]"><Trash size={14} /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Formulário inline de Nova subtarefa ou Editar tarefa/subtarefa */}
                  {form.type === 'sub' && form.parent.id === task.id && (
                    <div className="sm:ml-14"><TaskForm key={`sub-${task.id}`} parent={task} onCancel={() => setForm({ type: 'closed' })} onSave={saveTask} /></div>
                  )}
                  {inlineEdit && form.type === 'edit' && (
                    <div className="sm:ml-14"><TaskForm key={`edit-${form.task.id}`} task={form.task} onCancel={() => setForm({ type: 'closed' })} onSave={saveTask} /></div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>

      <footer className="mx-auto w-full max-w-4xl px-4 py-4 sm:px-6 border-t border-[var(--border)] flex justify-between text-xs text-[var(--muted)]">
        <span>TaskFlow · WEB 2</span>
        <span className="font-mono">API: {API_URL}</span>
      </footer>
    </div>
  );
}

// Formulário único para criar tarefa, criar subtarefa (com parent) ou editar (com task)
function TaskForm({ task, parent, onCancel, onSave }: {
  task?: Task; parent?: Task; onCancel: () => void; onSave: (data: Partial<Task>, editId?: string) => Promise<void>;
}) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'medium');
  const [status, setStatus] = useState<Status>(task?.status ?? 'pending');
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (title.trim().length < 2) return setError('Informe um título com pelo menos 2 caracteres.');
    setError('');
    setSaving(true);
    try {
      await onSave({ title: title.trim(), description: description.trim(), priority, status, dueDate: dueDate || null, parentId: parent?.id }, task?.id);
    } catch (err) {
      setError((err as Error).message || 'Erro ao salvar.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] p-4 space-y-3" noValidate>
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
        <span className="text-sm font-semibold">{task ? 'Editar tarefa' : parent ? `Nova subtarefa em: ${parent.title}` : 'Nova tarefa'}</span>
        <button type="button" onClick={onCancel} className="btn-ghost"><X size={15} weight="bold" /></button>
      </div>
      <div className="space-y-1">
        <label htmlFor="f-title" className="text-xs font-semibold">Título *</label>
        <input id="f-title" autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título da tarefa" className="input" />
      </div>
      <div className="space-y-1">
        <label htmlFor="f-desc" className="text-xs font-semibold">Descrição</label>
        <textarea id="f-desc" rows={2} value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Opcional..." className="input" />
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="space-y-1">
          <label htmlFor="f-pri" className="text-xs font-semibold">Prioridade *</label>
          <select id="f-pri" value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className="input">
            <option value="high">Alta</option><option value="medium">Média</option><option value="low">Baixa</option>
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="f-sta" className="text-xs font-semibold">Status *</label>
          <select id="f-sta" value={status} onChange={(e) => setStatus(e.target.value as Status)} className="input">
            <option value="pending">Pendente</option><option value="in_progress">Em andamento</option><option value="completed">Concluída</option>
          </select>
        </div>
        <div className="space-y-1">
          <label htmlFor="f-due" className="text-xs font-semibold">Data limite</label>
          <input id="f-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="input" />
        </div>
      </div>
      {error && <div role="alert" className="alert-err">{error}</div>}
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="btn-ghost px-3 py-2">Cancelar</button>
        <button type="submit" disabled={saving} className="btn text-xs">{saving ? 'Salvando...' : 'Salvar'}</button>
      </div>
    </form>
  );
}
