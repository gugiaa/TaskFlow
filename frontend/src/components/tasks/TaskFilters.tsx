import { FunnelSimple, MagnifyingGlass, X } from '@phosphor-icons/react';
import type { TaskFilters as TaskFiltersValue, TaskPriority, TaskStatus } from '../../types/task';
import { INPUT_BASE_CLASS } from '../ui/FormField';

interface TaskFiltersProps {
  filters: TaskFiltersValue;
  onChange: (next: TaskFiltersValue) => void;
}

export function TaskFilters({ filters, onChange }: TaskFiltersProps) {
  const hasActiveFilters =
    Boolean(filters.search?.trim()) ||
    (filters.status !== undefined && filters.status !== 'all') ||
    (filters.priority !== undefined && filters.priority !== 'all');

  return (
    <section
      aria-label="Filtros de tarefas"
      className="rounded-lg border border-slate-200 bg-white p-4"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end">
        <div className="sm:col-span-5 flex flex-col gap-1.5">
          <label htmlFor="filter-search" className="text-xs font-medium text-slate-700">
            Buscar tarefa ou subtarefa
          </label>
          <div className="relative">
            <MagnifyingGlass
              size={16}
              weight="regular"
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              id="filter-search"
              type="search"
              value={filters.search ?? ''}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              placeholder="Ex.: banco relacional, endpoint..."
              className={`${INPUT_BASE_CLASS} h-[38px] pl-9`}
            />
          </div>
        </div>

        <div className="sm:col-span-3 flex flex-col gap-1.5">
          <label htmlFor="filter-status" className="text-xs font-medium text-slate-700">
            Status
          </label>
          <select
            id="filter-status"
            value={filters.status ?? 'all'}
            onChange={(e) =>
              onChange({
                ...filters,
                status: e.target.value as TaskStatus | 'all',
              })
            }
            className={`${INPUT_BASE_CLASS} h-[38px]`}
          >
            <option value="all">Todos</option>
            <option value="pending">Pendente</option>
            <option value="in_progress">Em andamento</option>
            <option value="completed">Concluída</option>
          </select>
        </div>

        <div className="sm:col-span-3 flex flex-col gap-1.5">
          <label htmlFor="filter-priority" className="text-xs font-medium text-slate-700">
            Prioridade
          </label>
          <select
            id="filter-priority"
            value={filters.priority ?? 'all'}
            onChange={(e) =>
              onChange({
                ...filters,
                priority: e.target.value as TaskPriority | 'all',
              })
            }
            className={`${INPUT_BASE_CLASS} h-[38px]`}
          >
            <option value="all">Todas</option>
            <option value="high">Alta</option>
            <option value="medium">Média</option>
            <option value="low">Baixa</option>
          </select>
        </div>

        <div className="sm:col-span-1 flex sm:justify-end">
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={() => onChange({ status: 'all', priority: 'all', search: '' })}
              title="Limpar filtros"
              aria-label="Limpar filtros"
              className="inline-flex h-[38px] w-full sm:w-[38px] items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
            >
              <X size={16} weight="bold" aria-hidden="true" />
              <span className="sm:hidden text-xs font-medium">Limpar</span>
            </button>
          ) : (
            <div
              aria-hidden="true"
              className="hidden sm:flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-slate-400"
            >
              <FunnelSimple size={16} weight="regular" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
