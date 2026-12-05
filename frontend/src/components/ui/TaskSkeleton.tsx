export function TaskSkeleton() {
  return (
    <div
      aria-label="Carregando tarefas"
      className="border-t border-b border-[var(--border)] divide-y divide-[var(--border)]"
    >
      {[1, 2, 3].map((item) => (
        <div key={item} className="py-4 px-2 animate-pulse space-y-2.5">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="h-5 w-5 rounded-full bg-[var(--surface-hover)]" />
              <div className="h-4 w-2/3 max-w-sm rounded bg-[var(--surface-hover)]" />
            </div>
            <div className="flex items-center gap-3">
              <div className="h-4 w-14 rounded bg-[var(--surface-hover)]" />
              <div className="h-5 w-20 rounded-md bg-[var(--surface-hover)]" />
            </div>
          </div>
          <div className="pl-8 flex items-center gap-4">
            <div className="h-3 w-48 rounded bg-[var(--surface)]" />
            <div className="h-3 w-16 rounded bg-[var(--surface)]" />
          </div>
        </div>
      ))}
    </div>
  );
}
