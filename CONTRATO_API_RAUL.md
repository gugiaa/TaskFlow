# Contrato de API — Projeto WEB 2 (Front ↔ Back)

Este documento define o contrato exato entre o **Frontend (React + TypeScript)** e o **Backend (Raul)** para que ambos desenvolvam em paralelo sem quebra na integração.

- **Base URL padrão:** `http://localhost:3333/api` (configurável no front via `VITE_API_URL`)
- **Formato:** `Content-Type: application/json`
- **Autenticação:** Header `Authorization: Bearer <token>` nas rotas protegidas

---

## 1. Divisão recomendada dos dois bancos (Obrigatoriedade da disciplina)

1. **Banco Relacional (ex: PostgreSQL ou MySQL):**
   - `users` (`id`, `name`, `email` UNIQUE, `password_hash`, `created_at`)
   - `user_sessions` ou `task_audit_relations` (`id`, `user_id` FK → `users.id`, `action`, `created_at`) para garantir integridade referencial e chaves estrangeiras reais.
2. **Banco Não Relacional (MongoDB):**
   - Coleção `tasks`: documentos de tarefas vinculados ao `userId` do banco relacional, com `parentId`, `priority`, `status`, `dueDate` e suporte a composição (`subtasks` ou consulta agrupada por `parentId`).

---

## 2. Formato padrão de erro

Todas as respostas `4xx` / `5xx` devem retornar:

```json
{
  "error": {
    "code": "STRING_IDENTIFICADORA",
    "message": "Mensagem legível para exibir na interface."
  }
}
```

Códigos de regra de negócio esperados pelo frontend:
- `INVALID_CREDENTIALS` (`401`)
- `EMAIL_ALREADY_EXISTS` (`409`)
- `TASK_NOT_FOUND` (`404`)
- `NESTING_LIMIT_EXCEEDED` (`400`) — tentativa de criar subtarefa dentro de outra subtarefa (limite: 1 nível)
- `PARENT_HAS_OPEN_SUBTASKS` (`409`) — tentativa de concluir tarefa pai com subtarefas ainda abertas

---

## 3. Modelo de Dados

### `User`
```json
{
  "id": "usr_1",
  "name": "Guga Silva",
  "email": "guga@exemplo.com",
  "createdAt": "2026-12-03T18:00:00.000Z"
}
```

### `Task`
Cada subtarefa também é um registro `Task` completo (com prioridade e status próprios), vinculada à tarefa pai via `parentId`.

- `priority`: `"low" | "medium" | "high"`
- `status`: `"pending" | "in_progress" | "completed"`
- `parentId`: `string | null` (`null` = tarefa principal; `"<id>"` = subtarefa)
- `dueDate`: `"YYYY-MM-DD" | null`

```json
{
  "id": "tsk_101",
  "userId": "usr_1",
  "parentId": null,
  "title": "Finalizar projeto de WEB 2",
  "description": "Integrar frontend React com API e testar apresentação",
  "priority": "high",
  "status": "in_progress",
  "dueDate": "2026-12-08",
  "createdAt": "2026-12-03T18:10:00.000Z",
  "updatedAt": "2026-12-03T18:10:00.000Z",
  "subtasks": [
    {
      "id": "tsk_102",
      "userId": "usr_1",
      "parentId": "tsk_101",
      "title": "Subir endpoints no MongoDB",
      "description": "CRUD completo de tarefas com parentId",
      "priority": "high",
      "status": "completed",
      "dueDate": "2026-12-06",
      "createdAt": "2026-12-03T18:12:00.000Z",
      "updatedAt": "2026-12-03T18:15:00.000Z"
    }
  ]
}
```

---

## 4. Endpoints

### Autenticação
- `POST /auth/register`
  - Body: `{ "name": "...", "email": "...", "password": "..." }`
  - `201 Created`: `{ "token": "<jwt>", "user": User }`
- `POST /auth/login`
  - Body: `{ "email": "...", "password": "..." }`
  - `200 OK`: `{ "token": "<jwt>", "user": User }`
- `GET /auth/me` *(Header Authorization obrigatório)*
  - `200 OK`: `{ "user": User }`

### Tarefas e Composição
- `GET /tasks` *(Header Authorization obrigatório)*
  - Query params opcionais: `?status=pending|in_progress|completed&priority=low|medium|high&search=texto`
  - `200 OK`: `{ "tasks": Task[] }` (lista de tarefas raiz, cada uma trazendo seu array `subtasks: Task[]`)
- `POST /tasks` *(Header Authorization obrigatório)*
  - Body:
    ```json
    {
      "title": "Título obrigatório",
      "description": "Opcional",
      "priority": "medium",
      "status": "pending",
      "dueDate": "2026-12-08",
      "parentId": null
    }
    ```
  - Regra: se `parentId` não for `null`, validar que o pai existe, pertence ao usuário autenticado e tem `parentId === null` (máximo 1 nível).
  - `201 Created`: `{ "task": Task }`
- `GET /tasks/:id` *(Header Authorization obrigatório)*
  - `200 OK`: `{ "task": Task }` (com `subtasks` populado)
- `PATCH /tasks/:id` *(Header Authorization obrigatório)*
  - Body parcial: `{ "title"?, "description"?, "priority"?, "status"?, "dueDate"? }`
  - Regra: se `status === "completed"` e a tarefa tiver subtarefas com `status !== "completed"`, retornar `409` com `code: "PARENT_HAS_OPEN_SUBTASKS"`.
  - `200 OK`: `{ "task": Task }`
- `DELETE /tasks/:id` *(Header Authorization obrigatório)*
  - Regra: se for tarefa pai (`parentId === null`), executar **exclusão em cascata** removendo o pai e todas as subtarefas filhas.
  - `200 OK`: `{ "deletedIds": ["tsk_101", "tsk_102"] }`
