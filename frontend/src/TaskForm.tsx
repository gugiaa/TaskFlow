import { GitBranch, X } from '@phosphor-icons/react';
import { useState, type FormEvent } from 'react';
import type { Priority, Status, Task } from './api';

// O mesmo formulário cria tarefa principal, subtarefa (com parent) ou edita (com task)
export function TaskForm({
  task,
  parent,
  parentTitle,
  onCancel,
  onSave,
}: {
  task?: Task | null;
  parent?: Task | null;
  parentTitle?: string;
  onCancel: () => void;
  onSave: (data: Partial<Task>, editId?: string) => Promise<void>;
}) {
  const [title, setTitle] = useState(task?.title ?? '');
  const [description, setDescription] = useState(task?.description ?? '');
  const [priority, setPriority] = useState<Priority>(task?.priority ?? 'medium');
  const [status, setStatus] = useState<Status>(task?.status ?? 'pending');
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '');
  const [titleError, setTitleError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  const heading = task
    ? task.parentId
      ? 'Editar subtarefa'
      : 'Editar tarefa'
    : parent
      ? 'Nova subtarefa'
      : 'Nova tarefa';

  const contextParent = parent?.title ?? parentTitle;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError('');
    if (title.trim().length < 2) {
      setTitleError('Informe um título com pelo menos 2 caracteres.');
      return;
    }
    setTitleError('');
    setSaving(true);
    try {
      await onSave(
        {
          title: title.trim(),
          description: description.trim(),
          priority,
          status,
          dueDate: dueDate || null,
          // parentId define se a tarefa nasce como filha de outra ou como tarefa principal
          parentId: parent ? parent.id : undefined,
        },
        task?.id,
      );
    } catch (err) {
      setSubmitError((err as Error).message || 'Não foi possível salvar a tarefa.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section aria-label={heading} className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div>
          <h2 className="text-sm font-semibold">{heading}</h2>
          {contextParent && (
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-xs text-[var(--primary-ink)] font-medium">
              <GitBranch size={13} weight="bold" aria-hidden="true" />
              <span>Em: {contextParent}</span>
            </p>
          )}
        </div>
        <button type="button" onClick={onCancel} aria-label="Fechar formulário" className="btn-icon">
          <X size={15} weight="bold" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="task-title" className="text-xs font-semibold">Título *</label>
          <input
            id="task-title"
            type="text"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={parent ? 'Ex.: Criar endpoint DELETE /tasks/:id' : 'Ex.: Integrar API do Raul'}
            className="input"
          />
          {titleError && <p role="alert" className="text-xs font-medium text-[oklch(0.45_0.17_25)]">{titleError}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="task-description" className="text-xs font-semibold">Descrição</label>
          <textarea
            id="task-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Opcional: critérios ou observações..."
            className="input"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-priority" className="text-xs font-semibold">Prioridade *</label>
            <select id="task-priority" value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className="input">
              <option value="high">Alta</option>
              <option value="medium">Média</option>
              <option value="low">Baixa</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-status" className="text-xs font-semibold">Status *</label>
            <select id="task-status" value={status} onChange={(e) => setStatus(e.target.value as Status)} className="input">
              <option value="pending">Pendente</option>
              <option value="in_progress">Em andamento</option>
              <option value="completed">Concluída</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="task-due" className="text-xs font-semibold">Data limite</label>
            <input id="task-due" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className="input" />
          </div>
        </div>

        {submitError && (
          <div role="alert" className="rounded-lg border border-[oklch(0.86_0.08_25)] bg-[oklch(0.97_0.02_25)] px-3 py-2 text-xs font-medium text-[oklch(0.42_0.16_25)]">
            {submitError}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button type="button" disabled={saving} onClick={onCancel} className="rounded-lg px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)]">
            Cancelar
          </button>
          <button type="submit" disabled={saving} className="btn-primary text-xs">
            {saving ? 'Salvando...' : task ? 'Salvar alterações' : parent ? 'Adicionar subtarefa' : 'Criar tarefa'}
          </button>
        </div>
      </form>
    </section>
  );
}
