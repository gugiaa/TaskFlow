import { CheckSquareOffset } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { IS_MOCK_MODE } from '../../services/apiClient';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-[100dvh] grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg)]">
      <section className="lg:col-span-5 flex flex-col justify-between bg-[var(--brand-panel)] text-white px-7 py-10 sm:px-12 lg:py-14">
        <div className="space-y-10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-white/15 text-white">
              <CheckSquareOffset size={18} weight="bold" aria-hidden="true" />
            </div>
            <span className="text-base font-semibold tracking-tight">
              TaskFlow
            </span>
          </div>

          <div className="space-y-4">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-snug text-white">
              Suas tarefas organizadas em níveis claros, sem ruído.
            </h1>
            <p className="text-sm sm:text-base text-[oklch(0.84_0.03_145)] leading-relaxed max-w-[44ch]">
              Defina prioridades, divida entregas maiores em subtarefas completas e
              acompanhe o progresso real até a conclusão.
            </p>
          </div>

          <dl className="space-y-4 border-t border-white/15 pt-6 text-sm">
            <div>
              <dt className="font-semibold text-white">Prioridade explícita</dt>
              <dd className="text-[oklch(0.80_0.025_145)]">
                Classificação Alta, Média e Baixa com filtros por status e busca.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-white">Composição real</dt>
              <dd className="text-[oklch(0.80_0.025_145)]">
                Cada subtarefa tem status e prioridade próprios, bloqueio de pai com filhas abertas e exclusão em cascata.
              </dd>
            </div>
          </dl>
        </div>

        <p className="mt-10 text-xs font-mono text-[oklch(0.75_0.025_145)]">
          WEB 2 · {IS_MOCK_MODE ? 'Adapter: Mock Local' : 'Adapter: API REST'}
        </p>
      </section>

      <section className="lg:col-span-7 flex items-center justify-center bg-[var(--bg)] px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">
              {title}
            </h2>
            <p className="text-sm text-[var(--muted)]">{subtitle}</p>
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
