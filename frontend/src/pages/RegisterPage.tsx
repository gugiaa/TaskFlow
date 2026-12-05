import { useState, type FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/auth/AuthLayout';
import { FormField, INPUT_BASE_CLASS } from '../components/ui/FormField';
import { useAuth } from '../hooks/useAuth';
import { ApiRequestError } from '../services/apiClient';

export function RegisterPage() {
  const { user, register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nameError, setNameError] = useState<string | undefined>(undefined);
  const [emailError, setEmailError] = useState<string | undefined>(undefined);
  const [passwordError, setPasswordError] = useState<string | undefined>(undefined);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (user) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitError(null);
    let valid = true;

    if (name.trim().length < 2) {
      setNameError('Informe seu nome completo.');
      valid = false;
    } else {
      setNameError(undefined);
    }

    if (!email.trim() || !email.includes('@')) {
      setEmailError('Informe um e-mail válido.');
      valid = false;
    } else {
      setEmailError(undefined);
    }

    if (password.length < 6) {
      setPasswordError('A senha deve ter pelo menos 6 caracteres.');
      valid = false;
    } else {
      setPasswordError(undefined);
    }

    if (!valid) return;

    setIsSubmitting(true);
    try {
      await register({ name: name.trim(), email: email.trim(), password });
      navigate('/', { replace: true });
    } catch (err) {
      if (err instanceof ApiRequestError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Não foi possível criar a conta. Tente novamente.');
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      title="Criar nova conta"
      subtitle="Cadastre seu usuário para gerenciar tarefas pessoais."
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <FormField id="register-name" label="Nome" required error={nameError}>
          <input
            id="register-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome"
            className={INPUT_BASE_CLASS}
          />
        </FormField>

        <FormField id="register-email" label="E-mail" required error={emailError}>
          <input
            id="register-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nome@exemplo.com"
            className={INPUT_BASE_CLASS}
          />
        </FormField>

        <FormField
          id="register-password"
          label="Senha"
          required
          error={passwordError}
          helperText="Mínimo de 6 caracteres."
        >
          <input
            id="register-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Crie uma senha"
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
          {isSubmitting ? 'Cadastrando...' : 'Criar conta'}
        </button>
      </form>

      <p className="border-t border-[var(--border)] pt-4 text-center text-sm text-[var(--muted)]">
        Já possui conta?{' '}
        <Link
          to="/login"
          className="font-semibold text-[var(--primary-ink)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] rounded"
        >
          Entrar
        </Link>
      </p>
    </AuthLayout>
  );
}
