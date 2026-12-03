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
        setTitle('');
        setDescription('');
        setPriority('medium');
        setStatus('pending');
        setDueDate('');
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
    <aside
      aria-label={panelTitle}
      className="rounded-lg border border-slate-200 bg-white p-5"
    >
      <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3.5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">{panelTitle}</h2>
          <p className="mt-0.5 text-xs text-slate-600">
            {mode.type === 'create-root'
              ? 'Cadastre uma tarefa principal com prioridade.'
              : mode.type === 'create-subtask'
                ? 'Subtarefa completa com prioridade e status próprios.'
                : 'Atualize os dados e regras da tarefa.'}
          </p>
        </div>

        {mode.type !== 'create-root' && (
          <button
            type="button"
            onClick={onCancelMode}
            aria-label="Voltar para criação de tarefa"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          >
            <X size={16} weight="bold" aria-hidden="true" />
          </button>
        )}
      </div>

      {parentLabel && (
        <div className="mt-4 flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-900">
          <GitBranch size={15} weight="bold" className="mt-0.5 shrink-0" />
          <div className="min-w-0">
            <span className="font-semibold">Tarefa principal: </span>
            <span className="break-words">{parentLabel}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
        <FormField
          id="task-title"
          label="Título"
          required
          error={titleError}
        >
          <input
            id="task-title"
            type="text"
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

        <FormField
          id="task-description"
          label="Descrição"
          helperText="Opcional. Detalhe o escopo ou critério de conclusão."
        >
          <textarea
            id="task-description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Descreva os passos ou observações..."
            className={INPUT_BASE_CLASS}
          />
        </FormField>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
        </div>

        <FormField id="task-due-date" label="Data limite">
          <input
            id="task-due-date"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={INPUT_BASE_CLASS}
          />
        </FormField>

        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800"
          >
            {submitError}
          </div>
        )}

        <div className="flex items-center gap-2 pt-1">
          <button
            type="submit"
            disabled={isSubmitting}
            className="flex-1 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 whitespace-nowrap"
          >
            {isSubmitting
              ? 'Salvando...'
              : mode.type === 'edit'
                ? 'Salvar alterações'
                : mode.type === 'create-subtask'
                  ? 'Adicionar subtarefa'
                  : 'Criar tarefa'}
          </button>

          {mode.type !== 'create-root' && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onCancelMode}
              className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap"
            >
              Cancelar
            </button>
          )}
        </div>
      </form>
    </aside>
  );
}
