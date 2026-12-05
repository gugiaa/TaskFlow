import { CheckSquareOffset, SignOut } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { API_BASE_URL, IS_MOCK_MODE } from '../../services/apiClient';

export function AppShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-[100dvh] flex flex-col bg-[var(--bg)] text-[var(--ink)]">
      <header className="sticky top-0 z-20 h-14 border-b border-[var(--border)] bg-[var(--bg)]">
        <div className="mx-auto flex h-full max-w-4xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--primary)] text-white">
              <CheckSquareOffset size={16} weight="bold" aria-hidden="true" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-[var(--ink)]">
              TaskFlow
            </span>
          </div>

          {user && (
            <div className="flex items-center gap-4">
              <span className="hidden sm:inline text-xs text-[var(--muted)]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--ink)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] whitespace-nowrap"
              >
                <SignOut size={15} weight="regular" aria-hidden="true" />
                <span>Sair</span>
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>

      <footer className="mx-auto w-full max-w-4xl px-4 py-4 sm:px-6 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
        <span>TaskFlow · WEB 2</span>
        <span className="font-mono">
          {IS_MOCK_MODE ? 'Adapter: Mock Local' : `API: ${API_BASE_URL}`}
        </span>
      </footer>
    </div>
  );
}
