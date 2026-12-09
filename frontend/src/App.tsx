import { CheckSquareOffset } from '@phosphor-icons/react';
import { useEffect, useState, type FormEvent } from 'react';
import { api, clearToken, getToken, setToken, type User } from './api';
import { TasksPage } from './Tasks';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(() => Boolean(getToken()));

  // Restaura sessão se já houver token JWT salvo
  useEffect(() => {
    if (!getToken()) return;
    api.me().then((r) => setUser(r.user)).catch(() => clearToken()).finally(() => setChecking(false));
  }, []);

  if (checking) return <div className="min-h-[100dvh] flex items-center justify-center text-sm text-[var(--muted)]">Carregando...</div>;
  if (!user) return <AuthScreen onAuth={(u, t) => { setToken(t); setUser(u); }} />;
  return <TasksPage user={user} onLogout={() => { clearToken(); setUser(null); }} />;
}

// Tela única para Login e Cadastro (isRegister alterna o modo)
function AuthScreen({ onAuth }: { onAuth: (user: User, token: string) => void }) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isRegister && name.trim().length < 2) return setError('Informe seu nome completo.');
    if (!email.includes('@')) return setError('Informe um e-mail válido.');
    if (password.length < 6) return setError('A senha deve ter pelo menos 6 caracteres.');

    setError('');
    setLoading(true);
    try {
      const res = isRegister ? await api.register(name.trim(), email.trim(), password) : await api.login(email.trim(), password);
      onAuth(res.user, res.token);
    } catch (err) {
      setError((err as Error).message || 'Erro ao conectar à API.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-[100dvh] grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg)]">
      {/* Lado esquerdo verde escuro (marca e resumo) */}
      <section className="lg:col-span-5 flex flex-col justify-between bg-[var(--brand-panel)] text-white p-8 sm:p-12">
        <div className="space-y-8">
          <div className="flex items-center gap-2.5 font-semibold">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-white/15"><CheckSquareOffset size={18} weight="bold" /></span>
            <span>TaskFlow</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold leading-snug">Suas tarefas organizadas em níveis claros, sem ruído.</h1>
          <p className="text-sm text-[oklch(0.84_0.03_145)] max-w-[42ch]">Prioridades explícitas, subtarefas completas com progresso real e integração SQLite + MongoDB.</p>
        </div>
        <p className="mt-8 text-xs font-mono text-[oklch(0.75_0.025_145)]">WEB 2 · React + SQLite + MongoDB</p>
      </section>

      {/* Lado direito branco (formulário de login/cadastro) */}
      <section className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-sm space-y-5">
          <div>
            <h2 className="text-2xl font-semibold">{isRegister ? 'Criar nova conta' : 'Entrar na sua conta'}</h2>
            <p className="mt-1 text-sm text-[var(--muted)]">{isRegister ? 'Cadastre seu usuário.' : 'Acesse suas tarefas pessoais.'}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
            {/* Input Nome (só aparece no modo Cadastro) */}
            {isRegister && (
              <div className="space-y-1">
                <label htmlFor="auth-name" className="text-xs font-semibold">Nome *</label>
                <input id="auth-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Seu nome" className="input" />
              </div>
            )}
            {/* Input E-mail */}
            <div className="space-y-1">
              <label htmlFor="auth-email" className="text-xs font-semibold">E-mail *</label>
              <input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nome@exemplo.com" className="input" />
            </div>
            {/* Input Senha */}
            <div className="space-y-1">
              <label htmlFor="auth-password" className="text-xs font-semibold">Senha *</label>
              <input id="auth-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres" className="input" />
            </div>
            {error && <div role="alert" className="alert-err">{error}</div>}
            {/* Botão principal: Entrar ou Criar conta */}
            <button type="submit" disabled={loading} className="btn w-full py-2.5">
              {loading ? 'Enviando...' : isRegister ? 'Criar conta' : 'Entrar'}
            </button>
          </form>

          {/* Botão para alternar entre Login e Cadastro */}
          <p className="border-t border-[var(--border)] pt-4 text-center text-sm text-[var(--muted)]">
            {isRegister ? 'Já possui conta? ' : 'Ainda não tem conta? '}
            <button type="button" onClick={() => { setIsRegister((v) => !v); setError(''); }} className="font-semibold text-[var(--primary-ink)] hover:underline">
              {isRegister ? 'Entrar' : 'Criar conta'}
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}

export default App;
