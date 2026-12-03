# Gerenciador de Tarefas Pessoais (WEB 2)

Aplicação web desenvolvida para a disciplina de WEB 2 (apresentação em 09 e 10/12/2026).

- **Frontend (`frontend/`):** React + TypeScript + Vite + Tailwind CSS v4
- **Contrato de API:** [CONTRATO_API_RAUL.md](./CONTRATO_API_RAUL.md)

## Como rodar o Frontend localmente

```bash
cd frontend
npm install
npm run dev
```

Acesse `http://localhost:5173`.

## Alternando entre Mock Local e Backend (Raul)

Por padrão (sem `.env`), o frontend roda em modo Mock Local. Para configurar variáveis locais, copie `frontend/.env.example` para `frontend/.env`:

- **Sem backend (modo local em `localStorage`):**
  ```env
  VITE_API_URL=http://localhost:3333/api
  VITE_USE_MOCK=true
  ```
  Credencial demo já cadastrada no modo mock: `guga@web2.edu.br` / `123456`.

- **Integrado ao backend real do Raul:**
  ```env
  VITE_API_URL=http://localhost:3333/api
  VITE_USE_MOCK=false
  ```

## Scripts úteis

```bash
cd frontend
npm run lint   # Verificação oxlint
npm run build  # Type-check TypeScript + build Vite de produção
```
