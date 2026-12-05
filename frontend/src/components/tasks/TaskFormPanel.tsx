import { GitBranch, X } from '@phosphor-icons/react';
import { useState, type FormEvent } from 'react';
import { ApiRequestError } from '../../services/apiClient';
import type {
  CreateTaskPayload,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskPayload,
} from '../../types/task';
import { FormField, INPUT_BASE_CLASS } from '../ui/FormField';

export type TaskFormMode =
  | { type: 'create-root' }
  | { type: 'create-subtask'; parentTask: Task }
  | { type: 'edit'; task: Task; parentTitle?: string };

interface TaskFormPanelProps {
  mode: TaskFormMode;
  onCancelMode: () => void;
  onCreate: (payload: CreateTaskPayload) => Promise<void>;
  onUpdate: (id: string, payload: UpdateTaskPayload) => Promise<void>;
}

export function TaskFormPanel({
  mode,
  onCancelMode,
  onCreate,
  onUpdate,
}: TaskFormPanelProps) {
  const initialTask = mode.type === 'edit' ? mode.task : null;

  const [title, setTitle] = useState(initialTask?.title ?? '');
  const [description, setDescription] = useState(initialTask?.description ?? '');
  const [priority, setPriority] = useState<TaskPriority>(
    initialTask?.priority ?? 'medium',
  );
  const [status, setStatus] = useState<TaskStatus>(
    initialTask?.status ?? 'pending',
  );
  const [dueDate, setDueDate] = useState(initialTask?.dueDate ?? '');
  const [titleError, setTitleError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const panelTitle =
    mode.type === 'create-root'
      ? 'Nova tarefa'
      : mode.type === 'create-subtask'
        ? 'Nova subtarefa'
        : mode.task.parentId
          ? 'Editar subtarefa'
          : 'Editar tarefa';

  const parentLabel =
    mode.type === 'create-subtask'
      ? mode.parentTask.title
      : mode.type === 'edit'
        ? mode.parentTitle
        : undefined;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);

    if (title.trim().length < 2) {
      setTitleError('Informe um título com pelo menos 2 caracteres.');
      return;
    }
    setTitleError(undefined);

    setIsSubmitting(true);
    try {
      if (mode.type === 'edit') {
        await onUpdate(mode.task.id, {
          title: title.trim(),
          description: description.trim(),
          priority,
          status,
          dueDate: dueDate || null,
        });
      } else {
        await onCreate({
          title: title.trim(),
          description: description.trim(),
          priority,
          status,
          dueDate: dueDate || null,
          parentId: mode.type === 'create-subtask' ? mode.parentTask.id : null,
        });
      }
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Não foi possível salvar a tarefa. Tente novamente.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section
      aria-label={panelTitle}
      className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border)]">
        <div className="space-y-0.5">
          <h2 className="text-sm font-semibold text-[var(--ink)]">
            {panelTitle}
          </h2>
          {parentLabel && (
            <p className="inline-flex items-center gap-1.5 text-xs text-[var(--primary-ink)] font-medium">
              <GitBranch size={13} weight="bold" aria-hidden="true" />
              <span>Em: {parentLabel}</span>
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onCancelMode}
          aria-label="Fechar formulário"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
        >
          <X size={15} weight="bold" aria-hidden="true" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3.5" noValidate>
        <FormField id="task-title" label="Título" required error={titleError}>
          <input
            id="task-title"
            type="text"
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              mode.type === 'create-subtask'
                ? 'Ex.: Criar endpoint DELETE /tasks/:id'
                : 'Ex.: Integrar API do Raul'
            }
            className={INPUT_BASE_CLASS}
          />
        </FormField>

        <FormField id="task-description" label="Descrição">
          <textarea
            id="task-description"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Opcional: critérios ou observações..."
            className={INPUT_BASE_CLASS}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <FormField id="task-priority" label="Prioridade" required>
            <select
              id="task-priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className={INPUT_BASE_CLASS}
            >
              <option value="high">Alta</option>
              <option value="medium">Média</option>
              <option value="low">Baixa</option>
            </select>
          </FormField>

          <FormField id="task-status" label="Status" required>
            <select
              id="task-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className={INPUT_BASE_CLASS}
            >
              <option value="pending">Pendente</option>
              <option value="in_progress">Em andamento</option>
              <option value="completed">Concluída</option>
            </select>
          </FormField>

          <FormField id="task-due-date" label="Data limite">
            <input
              id="task-due-date"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={INPUT_BASE_CLASS}
            />
          </FormField>
        </div>

        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-[oklch(0.86_0.08_25)] bg-[oklch(0.97_0.02_25)] px-3 py-2 text-xs font-medium text-[oklch(0.42_0.16_25)]"
          >
            {submitError}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onCancelMode}
            className="rounded-lg px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--ink)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] whitespace-nowrap"
          >
            Cancelar
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-lg bg-[var(--primary)] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[var(--primary-hover)] active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 whitespace-nowrap"
          >
            {isSubmitting
              ? 'Salvando...'
              : mode.type === 'edit'
                ? 'Salvar alterações'
                : mode.type === 'create-subtask'
                  ? 'Adicionar subtarefa'
                  : 'Criar tarefa'}
          </button>
        </div>
      </form>
    </section>
  );
}
