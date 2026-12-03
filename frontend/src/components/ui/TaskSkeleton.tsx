export function TaskSkeleton() {
  return (
    <div
      aria-label="Carregando tarefas"
      className="rounded-lg border border-slate-200 bg-white divide-y divide-slate-200"
    >
      {[1, 2, 3].map((item) => (
        <div key={item} className="p-4 animate-pulse space-y-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              <div className="h-5 w-5 rounded-md bg-slate-200" />
              <div className="h-4 w-2/3 max-w-sm rounded bg-slate-200" />
            </div>
            <div className="flex items-center gap-2">
              <div className="h-5 w-24 rounded-md bg-slate-200" />
              <div className="h-5 w-20 rounded-md bg-slate-200" />
            </div>
          </div>
          <div className="pl-8 flex items-center gap-4">
            <div className="h-3 w-48 rounded bg-slate-100" />
            <div className="h-3 w-20 rounded bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
