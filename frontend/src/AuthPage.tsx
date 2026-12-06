import { CheckSquareOffset } from '@phosphor-icons/react';
import { useState, type FormEvent } from 'react';
import { api, type User } from './api';

export function AuthPage({ onAuth }: { onAuth: (user: User, token: string) => void }) {
  // Alterna a mesma tela entre Login (false) e Cadastro (true)
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [submitError, setSubmitError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError('');

    // Validação rápida antes de chamar a API
    const next: typeof errors = {};
    if (isRegister && name.trim().length < 2) next.name = 'Informe seu nome completo.';
    if (!email.trim() || !email.includes('@')) next.email = 'Informe um e-mail válido.';
    if (password.length < 6) next.password = 'A senha deve ter pelo menos 6 caracteres.';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    setLoading(true);
    try {
      const res = isRegister
        ? await api.register(name.trim(), email.trim(), password)
        : await api.login(email.trim(), password);
      onAuth(res.user, res.token);
    } catch (err) {
      setSubmitError((err as Error).message || 'Não foi possível conectar à API.');
    } finally {
      setLoading(false);
    }
  }

  function switchMode() {
    setIsRegister((v) => !v);
    setErrors({});
    setSubmitError('');
  }

  return (
    <div className="min-h-[100dvh] grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg)]">
      <section className="lg:col-span-5 flex flex-col justify-between bg-[var(--brand-panel)] text-white px-7 py-10 sm:px-12 lg:py-14">
        <div className="space-y-10">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-white/15">
              <CheckSquareOffset size={18} weight="bold" aria-hidden="true" />
            </div>
            <span className="text-base font-semibold tracking-tight">TaskFlow</span>
          </div>

          <div className="space-y-4">
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight leading-snug">
              Suas tarefas organizadas em níveis claros, sem ruído.
            </h1>
            <p className="text-sm sm:text-base text-[oklch(0.84_0.03_145)] leading-relaxed max-w-[44ch]">
              Defina prioridades, divida entregas maiores em subtarefas completas e acompanhe o progresso real até a conclusão.
            </p>
          </div>

          <dl className="space-y-4 border-t border-white/15 pt-6 text-sm">
            <div>
              <dt className="font-semibold">Prioridade explícita</dt>
              <dd className="text-[oklch(0.80_0.025_145)]">
                Classificação Alta, Média e Baixa com filtros por status e busca.
              </dd>
            </div>
            <div>
              <dt className="font-semibold">Composição real</dt>
              <dd className="text-[oklch(0.80_0.025_145)]">
                Cada subtarefa tem status e prioridade próprios, bloqueio de pai com filhas abertas e exclusão em cascata.
              </dd>
            </div>
          </dl>
        </div>

        <p className="mt-10 text-xs font-mono text-[oklch(0.75_0.025_145)]">
          WEB 2 · React + SQLite + MongoDB
        </p>
      </section>

      <section className="lg:col-span-7 flex items-center justify-center px-6 py-12 sm:px-12">
        <div className="w-full max-w-sm space-y-6">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight">
              {isRegister ? 'Criar nova conta' : 'Entrar na sua conta'}
            </h2>
            <p className="mt-1 text-sm text-[var(--muted)]">
              {isRegister
                ? 'Cadastre seu usuário para gerenciar tarefas pessoais.'
                : 'Acesse suas tarefas pessoais e subtarefas.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {isRegister && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="auth-name" className="text-xs font-semibold">Nome *</label>
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Seu nome"
                  className="input"
                />
                {errors.name && <p role="alert" className="text-xs font-medium text-[oklch(0.45_0.17_25)]">{errors.name}</p>}
              </div>
            )}

            <div className="flex flex-col gap-1.5">
              <label htmlFor="auth-email" className="text-xs font-semibold">E-mail *</label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nome@exemplo.com"
                className="input"
              />
              {errors.email && <p role="alert" className="text-xs font-medium text-[oklch(0.45_0.17_25)]">{errors.email}</p>}
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="auth-password" className="text-xs font-semibold">Senha *</label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isRegister ? 'Crie uma senha' : 'Mínimo 6 caracteres'}
                className="input"
              />
              {errors.password && <p role="alert" className="text-xs font-medium text-[oklch(0.45_0.17_25)]">{errors.password}</p>}
            </div>

            {submitError && (
              <div role="alert" className="rounded-lg border border-[oklch(0.86_0.08_25)] bg-[oklch(0.97_0.02_25)] px-3 py-2 text-xs font-medium text-[oklch(0.42_0.16_25)]">
                {submitError}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full py-2.5">
              {loading ? 'Enviando...' : isRegister ? 'Criar conta' : 'Entrar'}
            </button>
          </form>

          <p className="border-t border-[var(--border)] pt-4 text-center text-sm text-[var(--muted)]">
            {isRegister ? 'Já possui conta? ' : 'Ainda não tem conta? '}
            <button type="button" onClick={switchMode} className="font-semibold text-[var(--primary-ink)] hover:underline">
              {isRegister ? 'Entrar' : 'Criar conta'}
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
