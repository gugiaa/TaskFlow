import { useEffect, useState } from 'react';
import { api, clearToken, getToken, setToken, type User } from './api';
import { AuthPage } from './AuthPage';
import { TasksPage } from './TasksPage';

export function App() {
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(() => Boolean(getToken()));

  // Só entra direto se já existir um token válido salvo no navegador
  useEffect(() => {
    if (!getToken()) return;
    api
      .me()
      .then((res) => setUser(res.user))
      .catch(() => clearToken())
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center text-sm text-[var(--muted)]">
        Carregando sessão...
      </div>
    );
  }

  // Sem usuário autenticado, exibe login/cadastro; logado, abre a lista de tarefas
  if (!user) {
    return (
      <AuthPage
        onAuth={(u, token) => {
          setToken(token);
          setUser(u);
        }}
      />
    );
  }

  return (
    <TasksPage
      user={user}
      onLogout={() => {
        clearToken();
        setUser(null);
      }}
    />
  );
}

export default App;
