# TaskFlow (WEB 2)

Aplicação web para gestão de tarefas pessoais com prioridade e composição em subtarefas.

- **Frontend (`frontend/`):** React + TypeScript + Vite + Tailwind CSS v4 (8 arquivos planos em `frontend/src/`).
- **Backend:** [rillmind/taskflow-api](https://github.com/rillmind/taskflow-api) (Go + SQLite + MongoDB).
- **Contrato da API:** [CONTRATO_API_RAUL.md](./CONTRATO_API_RAUL.md)

## Como rodar tudo localmente

1. Suba o backend (no repositório `taskflow-api`):
   ```bash
   docker compose up -d --build
   ```
   A API sobe em `http://localhost:3333/api`.

2. Suba o frontend:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```
   Acesse `http://localhost:5173`. (Opcional: copie `frontend/.env.example` para `frontend/.env` para mudar `VITE_API_URL`.)

## Scripts do frontend

```bash
cd frontend
npm run lint   # Verificação oxlint
npm run build  # Type-check TypeScript + build Vite
```
