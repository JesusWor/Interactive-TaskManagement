# TaskFlow Backend — Guía de despliegue con NeonTech

## 1. Crear base de datos en NeonTech

1. Ir a https://console.neon.tech → **New Project**
2. Nombre: `taskflow-prod`
3. Region: la más cercana a tu frontend
4. Copiar el **Connection string** (formato: `postgresql://user:pass@ep-xxx.neon.tech/taskflow?sslmode=require`)

## 2. Ejecutar el schema SQL

En NeonTech → **SQL Editor**:
```
Pegar todo el contenido de: src/db/schema.sql
Ejecutar
```

Esto crea todas las tablas, índices, triggers y datos de prueba.

> **IMPORTANTE**: El seed usa un hash de bcrypt para la contraseña `"password"` (sin números).
> Para usar `"password123"` genera el hash correcto:
> ```bash
> node -e "const b=require('bcryptjs'); b.hash('password123',10).then(console.log)"
> ```
> Y reemplaza `$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi` en el INSERT de users.

## 3. Configurar variables de entorno

```bash
cp .env.example .env
# Editar .env con tus valores reales
```

Variables obligatorias:
| Variable | Descripción |
|---|---|
| `DATABASE_URL` | Connection string de NeonTech |
| `JWT_SECRET` | String aleatorio ≥ 64 chars |
| `JWT_REFRESH_SECRET` | String aleatorio diferente al anterior |
| `FRONTEND_URL` | URL de tu frontend desplegado |

## 4. Instalar y ejecutar localmente

```bash
cd backend
npm install
npm run dev        # desarrollo con hot-reload
# o
npm run build && npm start   # producción
```

## 5. Desplegar en Railway (recomendado)

1. [railway.app](https://railway.app) → New Project → Deploy from GitHub
2. Root directory: `backend`
3. Variables de entorno: copiar de `.env`
4. Railway detecta Node.js automáticamente y ejecuta `npm start`

También funciona en: **Render**, **Fly.io**, **Heroku**, **DigitalOcean App Platform**

## 6. Conectar el frontend al backend

En la raíz del proyecto frontend, crear `.env`:
```
VITE_API_URL=https://tu-backend.railway.app/api
VITE_WS_URL=wss://tu-backend.railway.app/ws
```

Y en `src/app/context/AppContext.tsx`, reemplazar el `login` mock por:
```ts
import { authApi } from '../services/api'
const user = await authApi.login(email, password)
```

## API Reference

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/auth/register` | Registrar usuario |
| POST | `/api/auth/login` | Login → JWT |
| POST | `/api/auth/refresh` | Renovar token |
| POST | `/api/auth/logout` | Cerrar sesión |
| GET  | `/api/auth/me` | Usuario actual |
| GET  | `/api/projects` | Listar proyectos |
| POST | `/api/projects` | Crear proyecto |
| PATCH| `/api/projects/:id` | Editar proyecto |
| DELETE| `/api/projects/:id` | Eliminar proyecto |
| GET  | `/api/tasks?project_id=` | Listar tareas |
| POST | `/api/tasks` | Crear tarea |
| PATCH| `/api/tasks/:id` | Editar tarea |
| DELETE| `/api/tasks/:id` | Eliminar tarea |
| POST | `/api/tasks/:id/subtasks` | Agregar subtarea |
| PATCH| `/api/tasks/:id/subtasks/:sid/toggle` | Marcar subtarea |
| POST | `/api/tasks/:id/notes` | Agregar nota |
| GET  | `/api/users` | Listar usuarios |

## WebSocket Events

Conectar a: `ws://host/ws?token=<JWT>`

| Evento (servidor → cliente) | Payload |
|---|---|
| `task:created` | Task completa |
| `task:updated` | Task actualizada |
| `task:deleted` | `{id, project_id}` |
| `subtask:toggled` | `{task_id, subtask_id, completed}` |
| `note:created` | Note con autor |
| `presence` | `{online_user_ids: string[]}` |
| `user:joined` | `{user_id, name}` |
| `user:left` | `{user_id}` |
