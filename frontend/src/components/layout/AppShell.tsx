import { CheckSquareOffset, SignOut } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { API_BASE_URL, IS_MOCK_MODE } from '../../services/apiClient';

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <header className="sticky top-0 z-20 h-16 border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-700 text-white">
              <CheckSquareOffset size={20} weight="bold" aria-hidden="true" />
            </div>
            <div className="flex items-baseline gap-2.5 min-w-0">
              <span className="text-base font-semibold tracking-tight text-slate-900">
                TaskFlow
              </span>
              <span
                title={
                  IS_MOCK_MODE
                    ? 'Executando com mockDb em localStorage'
                    : `Conectado à API em ${API_BASE_URL}`
                }
                className={`hidden sm:inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-mono ${
                  IS_MOCK_MODE
                    ? 'border-amber-200 bg-amber-50 text-amber-800'
                    : 'border-emerald-200 bg-emerald-50 text-emerald-800'
                }`}
              >
                {IS_MOCK_MODE ? 'Adapter: Mock Local' : 'Adapter: API REST'}
              </span>
            </div>
          </div>

          {user && (
            <div className="flex items-center gap-3">
              <div className="hidden md:flex flex-col items-end leading-tight">
                <span className="text-sm font-medium text-slate-900">{user.name}</span>
                <span className="text-xs text-slate-600">{user.email}</span>
              </div>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-100 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 whitespace-nowrap"
              >
                <SignOut size={16} weight="regular" aria-hidden="true" />
                <span>Sair</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {children}
      </main>
    </div>
  );
}
