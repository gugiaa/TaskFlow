import { MagnifyingGlass, X } from '@phosphor-icons/react';
import type { TaskFilters as TaskFiltersValue, TaskPriority, TaskStatus } from '../../types/task';
import { INPUT_BASE_CLASS } from '../ui/FormField';

interface TaskFiltersProps {
  filters: TaskFiltersValue;
  onChange: (next: TaskFiltersValue) => void;
}

const STATUS_TABS: Array<{ value: TaskStatus | 'all'; label: string }> = [
  { value: 'all', label: 'Todas' },
  { value: 'pending', label: 'Pendentes' },
  { value: 'in_progress', label: 'Em andamento' },
  { value: 'completed', label: 'Concluídas' },
];

export function TaskFilters({ filters, onChange }: TaskFiltersProps) {
  const activeStatus = filters.status ?? 'all';
  const hasActiveFilters =
    Boolean(filters.search?.trim()) ||
    activeStatus !== 'all' ||
    (filters.priority !== undefined && filters.priority !== 'all');

  return (
    <section aria-label="Filtros de tarefas" className="space-y-3">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div
          role="group"
          aria-label="Filtrar por status"
          className="inline-flex flex-wrap gap-1 rounded-lg bg-[var(--surface)] p-1 border border-[var(--border)]"
        >
          {STATUS_TABS.map((tab) => {
            const isSelected = activeStatus === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onChange({ ...filters, status: tab.value })}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] whitespace-nowrap ${
                  isSelected
                    ? 'bg-[var(--bg)] text-[var(--ink)] shadow-xs border border-[var(--border)]'
                    : 'text-[var(--ink-secondary)] hover:text-[var(--ink)] border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-end gap-2.5">
          <div className="flex flex-col gap-1 flex-1 min-w-[190px] sm:w-56">
            <label
              htmlFor="filter-search"
              className="text-xs font-medium text-[var(--muted)]"
            >
              Buscar
            </label>
            <div className="relative">
              <MagnifyingGlass
                size={15}
                weight="regular"
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted)]"
              />
              <input
                id="filter-search"
                type="search"
                value={filters.search ?? ''}
                onChange={(e) => onChange({ ...filters, search: e.target.value })}
                placeholder="Título ou subtarefa..."
                className={`${INPUT_BASE_CLASS} h-9 pl-8 text-xs`}
              />
            </div>
          </div>

          <div className="flex flex-col gap-1 w-32">
            <label
              htmlFor="filter-priority"
              className="text-xs font-medium text-[var(--muted)]"
            >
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
              className={`${INPUT_BASE_CLASS} h-9 text-xs`}
            >
              <option value="all">Todas</option>
              <option value="high">Alta</option>
              <option value="medium">Média</option>
              <option value="low">Baixa</option>
            </select>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={() =>
                onChange({ status: 'all', priority: 'all', search: '' })
              }
              title="Limpar filtros"
              aria-label="Limpar filtros"
              className="inline-flex h-9 items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-[var(--ink-secondary)] hover:bg-[var(--surface)] hover:text-[var(--ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] whitespace-nowrap"
            >
              <X size={14} weight="bold" aria-hidden="true" />
              <span>Limpar</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
