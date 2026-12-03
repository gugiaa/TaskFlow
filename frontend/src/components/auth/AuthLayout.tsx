import {
  CheckSquareOffset,
  Database,
  GitBranch,
  ListChecks,
} from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { IS_MOCK_MODE } from '../../services/apiClient';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
}

export function AuthLayout({ title, subtitle, children }: AuthLayoutProps) {
  return (
    <div className="min-h-[100dvh] grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg-canvas)]">
      <section className="lg:col-span-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200 bg-white px-6 py-10 sm:px-12 lg:py-14">
        <div className="max-w-lg space-y-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-700 text-white">
              <CheckSquareOffset size={22} weight="bold" aria-hidden="true" />
            </div>
            <div>
              <span className="text-lg font-semibold tracking-tight text-slate-900">
                TaskFlow
              </span>
              <p className="text-xs text-slate-600">Projeto WEB 2</p>
            </div>
          </div>

          <div className="space-y-3">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900">
              Gestão de tarefas pessoais com composição hierárquica
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-[60ch]">
              Organize entregas com prioridades definidas, quebre tarefas complexas
              em subtarefas completas e acompanhe o progresso em tempo real.
            </p>
          </div>

          <ul className="space-y-4 pt-2">
            <li className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-blue-700">
                <ListChecks size={18} weight="regular" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Prioridades e filtros combinados
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Classifique tarefas em Alta, Média ou Baixa e filtre por status ou busca textual.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-blue-700">
                <GitBranch size={18} weight="regular" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Composição Pai e Subtarefas
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Cada subtarefa é uma tarefa completa, com progresso calculado, bloqueio de conclusão e exclusão em cascata.
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 text-blue-700">
                <Database size={18} weight="regular" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Contrato pronto para Relacional + MongoDB
                </h2>
                <p className="text-xs sm:text-sm text-slate-600">
                  Serviços desacoplados para alternar entre o adapter local de teste e a API REST do backend.
                </p>
              </div>
            </li>
          </ul>
        </div>

        <p className="mt-10 text-xs text-slate-600 font-mono">
          {IS_MOCK_MODE
            ? 'Modo ativo: Mock Local (localStorage)'
            : 'Modo ativo: API REST integrada'}
        </p>
      </section>

      <section className="lg:col-span-6 flex items-center justify-center px-6 py-10 sm:px-12">
        <div className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl font-semibold text-slate-900">{title}</h2>
            <p className="text-sm text-slate-600">{subtitle}</p>
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
