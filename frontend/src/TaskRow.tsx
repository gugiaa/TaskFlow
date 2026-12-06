import {
  ArrowBendDownRight,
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
import type { Priority, Status, Task } from './api';

const PRIORITY_STYLE: Record<Priority, { label: string; dot: string; text: string }> = {
  high: { label: 'Alta', dot: 'bg-[oklch(0.52_0.19_25)]', text: 'text-[oklch(0.45_0.17_25)]' },
  medium: { label: 'Média', dot: 'bg-[oklch(0.62_0.15_70)]', text: 'text-[oklch(0.46_0.12_65)]' },
  low: { label: 'Baixa', dot: 'bg-[oklch(0.62_0.015_145)]', text: 'text-[var(--ink-secondary)]' },
};

const STATUS_STYLE: Record<Status, { label: string; pill: string }> = {
  pending: { label: 'Pendente', pill: 'bg-[var(--surface)] text-[var(--ink-secondary)]' },
  in_progress: { label: 'Em andamento', pill: 'bg-[oklch(0.94_0.03_235)] text-[oklch(0.38_0.12_235)]' },
  completed: { label: 'Concluída', pill: 'bg-[var(--primary-soft)] text-[var(--primary-ink)]' },
};

function PriorityLabel({ priority }: { priority: Priority }) {
  const p = PRIORITY_STYLE[priority];
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap ${p.text}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${p.dot}`} aria-hidden="true" />
      <span>{p.label}</span>
    </span>
  );
}

export function TaskRow({
  task,
  expanded,
  error,
  composer,
  onToggleExpand,
  onStatusChange,
  onAddSubtask,
  onEdit,
  onDelete,
}: {
  task: Task;
  expanded: boolean;
  error?: string;
  composer?: ReactNode;
  onToggleExpand: () => void;
  onStatusChange: (task: Task, status: Status) => Promise<void>;
  onAddSubtask: () => void;
  onEdit: (target: Task, parentTitle?: string) => void;
  onDelete: (target: Task) => Promise<void>;
}) {
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const subtasks = task.subtasks ?? [];

  // Progresso da composição e trava visual se houver subtarefa em aberto
  const doneCount = subtasks.filter((s) => s.status === 'completed').length;
  const percent = subtasks.length ? Math.round((doneCount / subtasks.length) * 100) : 0;
  const blocked = task.status !== 'completed' && doneCount < subtasks.length;
  const completed = task.status === 'completed';

  return (
    <article className="py-4 px-1 sm:px-2 bg-[var(--bg)] space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-2.5 min-w-0 flex-1">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={expanded}
            aria-label={expanded ? `Recolher subtarefas de ${task.title}` : `Expandir subtarefas de ${task.title}`}
            className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md hover:bg-[var(--surface)] ${
              subtasks.length ? 'text-[var(--ink-secondary)]' : 'text-[var(--border-strong)]'
            }`}
          >
            {expanded ? <CaretDown size={14} weight="bold" /> : <CaretRight size={14} weight="bold" />}
          </button>

          <button
            type="button"
            onClick={() => onStatusChange(task, completed ? 'pending' : 'completed')}
            title={blocked ? 'Conclua as subtarefas abertas antes de finalizar a tarefa principal' : completed ? 'Reabrir tarefa' : 'Concluir tarefa'}
            aria-label={completed ? `Reabrir tarefa ${task.title}` : `Concluir tarefa ${task.title}`}
            className="mt-0.5 shrink-0 rounded-full text-[var(--muted)] hover:text-[var(--primary)]"
          >
            {completed ? (
              <CheckCircle size={20} weight="fill" className="text-[var(--primary)]" />
            ) : blocked ? (
              <LockSimple size={20} className="text-[oklch(0.52_0.14_70)]" />
            ) : (
              <Circle size={20} />
            )}
          </button>

          <div className="min-w-0 flex-1 space-y-1">
            <h2 className={`text-[15px] font-semibold leading-snug ${completed ? 'line-through text-[var(--muted)]' : ''}`}>
              {task.title}
            </h2>
            {task.description && <p className="text-sm text-[var(--ink-secondary)] max-w-[65ch]">{task.description}</p>}

            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 pt-1">
              <PriorityLabel priority={task.priority} />
              <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[task.status].pill}`}>
                {STATUS_STYLE[task.status].label}
              </span>
              {task.dueDate && (
                <span className="inline-flex items-center gap-1 text-xs font-mono text-[var(--muted)]">
                  <CalendarBlank size={13} aria-hidden="true" />
                  {task.dueDate.split('-').reverse().join('/')}
                </span>
              )}
              {/* Barra de progresso das subtarefas */}
              {subtasks.length > 0 && (
                <button type="button" onClick={onToggleExpand} className="inline-flex items-center gap-2 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink)]">
                  <span className="font-mono tabular-nums font-medium">{doneCount}/{subtasks.length}</span>
                  <span className="h-1.5 w-14 overflow-hidden rounded-full bg-[var(--border)]">
                    <span className="block h-full bg-[var(--primary)] transition-all" style={{ width: `${percent}%` }} />
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 pl-14 sm:pl-0 shrink-0">
          <button type="button" onClick={onAddSubtask} className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface)] hover:text-[var(--ink)] whitespace-nowrap">
            <Plus size={13} weight="bold" aria-hidden="true" />
            <span>Subtarefa</span>
          </button>
          <button type="button" onClick={() => onEdit(task)} aria-label={`Editar tarefa ${task.title}`} className="btn-icon">
            <PencilSimple size={15} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setConfirmId(confirmId === task.id ? null : task.id)} aria-label={`Excluir tarefa ${task.title}`} className="btn-icon hover:text-[oklch(0.45_0.17_25)]">
            <Trash size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Erro de regra de negócio (ex.: tentar concluir pai com subtarefa pendente) */}
      {error && (
        <div role="alert" className="ml-8 sm:ml-14 flex items-start gap-2 rounded-lg border border-[oklch(0.84_0.08_70)] bg-[oklch(0.97_0.03_75)] px-3 py-2 text-xs font-medium text-[oklch(0.40_0.11_65)]">
          <WarningCircle size={16} weight="bold" className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Confirmação antes da exclusão em cascata no backend */}
      {confirmId === task.id && (
        <div className="ml-8 sm:ml-14 flex flex-col gap-2 rounded-lg border border-[oklch(0.86_0.08_25)] bg-[oklch(0.97_0.02_25)] px-3 py-2.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs font-medium text-[oklch(0.40_0.15_25)]">
            {subtasks.length ? `Esta tarefa possui ${subtasks.length} subtarefa(s). Excluir removerá tudo em cascata.` : 'Confirmar exclusão desta tarefa?'}
          </p>
          <div className="flex gap-2 shrink-0">
            <button type="button" onClick={() => setConfirmId(null)} className="rounded-md border border-[var(--border-strong)] bg-[var(--bg)] px-2.5 py-1 text-xs font-medium">Cancelar</button>
            <button type="button" onClick={() => onDelete(task)} className="rounded-md bg-[oklch(0.48_0.18_25)] px-2.5 py-1 text-xs font-medium text-white">Confirmar exclusão</button>
          </div>
        </div>
      )}

      {expanded && (
        <div className="ml-8 sm:ml-14 rounded-lg bg-[var(--surface)] border border-[var(--border)] divide-y divide-[var(--border)]">
          {subtasks.length === 0 ? (
            <div className="py-3 px-4 flex items-center justify-between gap-3">
              <p className="text-xs text-[var(--muted)]">Nenhuma subtarefa vinculada ainda.</p>
              <button type="button" onClick={onAddSubtask} className="text-xs font-semibold text-[var(--primary-ink)] hover:underline">
                Adicionar subtarefa
              </button>
            </div>
          ) : (
            subtasks.map((sub) => {
              const subDone = sub.status === 'completed';
              return (
                <div key={sub.id} className="py-2.5 px-3 sm:px-4 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <ArrowBendDownRight size={14} aria-hidden="true" className="mt-1 shrink-0 text-[var(--muted)]" />
                    <button
                      type="button"
                      onClick={() => onStatusChange(sub, subDone ? 'pending' : 'completed')}
                      aria-label={subDone ? `Reabrir subtarefa ${sub.title}` : `Concluir subtarefa ${sub.title}`}
                      className="mt-0.5 shrink-0 text-[var(--muted)] hover:text-[var(--primary)]"
                    >
                      {subDone ? <CheckCircle size={18} weight="fill" className="text-[var(--primary)]" /> : <Circle size={18} />}
                    </button>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className={`text-sm font-medium leading-snug ${subDone ? 'line-through text-[var(--muted)]' : ''}`}>{sub.title}</p>
                      {sub.description && <p className="text-xs text-[var(--muted)]">{sub.description}</p>}
                      <div className="flex flex-wrap items-center gap-3 pt-0.5">
                        <PriorityLabel priority={sub.priority} />
                        {sub.dueDate && (
                          <span className="inline-flex items-center gap-1 text-xs text-[var(--muted)] font-mono">
                            <CalendarBlank size={12} aria-hidden="true" />
                            {sub.dueDate.split('-').reverse().join('/')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 pl-11 sm:pl-0 shrink-0">
                    <select
                      aria-label={`Status da subtarefa ${sub.title}`}
                      value={sub.status}
                      onChange={(e) => onStatusChange(sub, e.target.value as Status)}
                      className="rounded-md border border-[var(--border)] bg-[var(--bg)] px-2 py-1 text-xs font-medium text-[var(--ink-secondary)]"
                    >
                      <option value="pending">Pendente</option>
                      <option value="in_progress">Em andamento</option>
                      <option value="completed">Concluída</option>
                    </select>
                    <button type="button" onClick={() => onEdit(sub, task.title)} aria-label={`Editar subtarefa ${sub.title}`} className="btn-icon">
                      <PencilSimple size={14} aria-hidden="true" />
                    </button>
                    {confirmId === sub.id ? (
                      <div className="flex gap-1">
                        <button type="button" onClick={() => setConfirmId(null)} className="rounded-md px-2 py-1 text-xs">Não</button>
                        <button type="button" onClick={() => onDelete(sub)} className="rounded-md bg-[oklch(0.48_0.18_25)] px-2 py-1 text-xs text-white">Excluir</button>
                      </div>
                    ) : (
                      <button type="button" onClick={() => setConfirmId(sub.id)} aria-label={`Excluir subtarefa ${sub.title}`} className="btn-icon hover:text-[oklch(0.45_0.17_25)]">
                        <Trash size={14} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {composer && <div className="sm:ml-14 pt-1">{composer}</div>}
    </article>
  );
}
