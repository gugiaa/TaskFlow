import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { FormField, INPUT_BASE_CLASS } from '../components/ui/FormField';
import { useAuth } from '../hooks/useAuth';
import { ApiRequestError, IS_MOCK_MODE } from '../services/apiClient';

export function LoginPage() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function submitCredentials(nextEmail: string, nextPassword: string) {
    setSubmitError(null);
    let valid = true;

    if (!nextEmail.trim() || !nextEmail.includes('@')) {
      setEmailError('Informe um e-mail válido.');
      valid = false;
    } else {
      setEmailError(undefined);
    }

    if (nextPassword.length < 6) {
      setPasswordError('A senha deve ter pelo menos 6 caracteres.');
      valid = false;
    } else {
      setPasswordError(undefined);
    }

    if (!valid) return;

    setIsSubmitting(true);
    try {
      await login({ email: nextEmail, password: nextPassword });
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Falha ao autenticar. Verifique sua conexão com a API.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void submitCredentials(email, password);
  }

  return (
    <AuthLayout
      title="Entrar na sua conta"
      subtitle="Acesse suas tarefas pessoais e subtarefas."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormField id="login-email" label="E-mail" required error={emailError}>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@exemplo.com"
            className={INPUT_BASE_CLASS}
          />
        </FormField>

        <FormField id="login-password" label="Senha" required error={passwordError}>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            className={INPUT_BASE_CLASS}
          />
        </FormField>

        {submitError && (
          <div
            role="alert"
            className="rounded-lg border border-[oklch(0.86_0.08_25)] bg-[oklch(0.97_0.02_25)] px-3 py-2 text-xs font-medium text-[oklch(0.42_0.16_25)]"
          >
            {submitError}
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-lg bg-[var(--primary)] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--primary-hover)] active:scale-[0.98] disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] focus-visible:ring-offset-2 whitespace-nowrap"
        >
          {isSubmitting ? 'Entrando...' : 'Entrar'}
        </button>

        {IS_MOCK_MODE && (
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              setEmail('guga@web2.edu.br');
              setPassword('123456');
              void submitCredentials('guga@web2.edu.br', '123456');
            }}
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface)] px-4 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:bg-[var(--surface-hover)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] whitespace-nowrap"
          >
            Entrar com conta demo (guga@web2.edu.br)
          </button>
        )}
      </form>

      <p className="border-t border-[var(--border)] pt-4 text-center text-sm text-[var(--muted)]">
        Ainda não tem conta?{' '}
        <Link
          to="/register"
          className="font-semibold text-[var(--primary-ink)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded"
        >
          Criar conta
        </Link>
      </p>
    </AuthLayout>
  );
}
