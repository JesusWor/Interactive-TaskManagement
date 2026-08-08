/**
 * API client para conectar el frontend con el backend TaskFlow
 *
 * Uso: cambia VITE_API_URL en .env para apuntar al backend real
 * Por defecto usa datos mock (modo offline)
 */

const BASE_URL = (import.meta as any).env?.VITE_API_URL ?? 'http://localhost:4000/api'

let accessToken: string | null = localStorage.getItem('tf_access_token')
let refreshToken: string | null = localStorage.getItem('tf_refresh_token')

function setTokens(access: string, refresh: string) {
  accessToken = access
  refreshToken = refresh
  localStorage.setItem('tf_access_token', access)
  localStorage.setItem('tf_refresh_token', refresh)
}

function clearTokens() {
  accessToken = null
  refreshToken = null
  localStorage.removeItem('tf_access_token')
  localStorage.removeItem('tf_refresh_token')
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  retry = true
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> ?? {}),
  }
  if (accessToken) headers['Authorization'] = `Bearer ${accessToken}`

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers })

  if (res.status === 401 && retry && refreshToken) {
    // Intentar renovar el token
    const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    })
    if (refreshRes.ok) {
      const data = await refreshRes.json()
      setTokens(data.accessToken, data.refreshToken)
      return request<T>(path, options, false)
    } else {
      clearTokens()
      window.location.href = '/login'
      throw new Error('Sesión expirada')
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: `HTTP ${res.status}` }))
    throw new Error(err.error ?? `HTTP ${res.status}`)
  }

  return res.json() as Promise<T>
}

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  async login(email: string, password: string) {
    const data = await request<{ user: any; accessToken: string; refreshToken: string }>(
      '/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }
    )
    setTokens(data.accessToken, data.refreshToken)
    return data.user
  },

  async register(name: string, email: string, password: string, color?: string) {
    const data = await request<{ user: any; accessToken: string; refreshToken: string }>(
      '/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, color }) }
    )
    setTokens(data.accessToken, data.refreshToken)
    return data.user
  },

  async logout() {
    await request('/auth/logout', { method: 'POST', body: JSON.stringify({ refreshToken }) }).catch(() => {})
    clearTokens()
  },

  async me() {
    return request<{ user: any }>('/auth/me').then(d => d.user)
  },

  isAuthenticated: () => !!accessToken,
  getToken: () => accessToken,
}

// ─── Helpers de conversión camelCase ↔ snake_case ─────────────────────────────
function isPlainObject(v: any) {
  return v !== null && typeof v === 'object' && !Array.isArray(v) && !(v instanceof Date)
}
function snakeToCamel(s: string) {
  return s.replace(/_([a-zA-Z0-9])/g, (_, c) => c.toUpperCase())
}
function camelToSnake(s: string) {
  return s.replace(/[A-Z]/g, c => '_' + c.toLowerCase())
}
function deepTransform(value: any, fn: (s: string) => string): any {
  if (Array.isArray(value)) return value.map(v => deepTransform(v, fn))
  if (isPlainObject(value)) {
    const out: Record<string, any> = {}
    for (const [k, v] of Object.entries(value)) out[fn(k)] = deepTransform(v, fn)
    return out
  }
  return value
}
const toApi = (data: any) => deepTransform(data, camelToSnake)
const fromApi = <T,>(data: any): T => deepTransform(data, snakeToCamel)

// Caso especial: frontend usa `order`, backend usa `sort_order`
function taskToApi(data: any) {
  const { order, ...rest } = data
  const out = toApi(rest)
  if (order !== undefined) out.sort_order = order
  return out
}
function taskFromApi(data: any) {
  const { sort_order, ...rest } = data ?? {}
  const out = fromApi<any>(rest)
  if (sort_order !== undefined) out.order = sort_order
  return out
}

// ─── Projects ────────────────────────────────────────────────────────────────
export const projectsApi = {
  list: () => request<{ projects: any[] }>('/projects').then(d => d.projects.map(p => fromApi<any>(p))),
  get:  (id: string) => request<{ project: any }>(`/projects/${id}`).then(d => fromApi<any>(d.project)),
  create: (data: any) => request<{ project: any }>('/projects', { method: 'POST', body: JSON.stringify(toApi(data)) }).then(d => fromApi<any>(d.project)),
  update: (id: string, data: any) => request<{ project: any }>(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(toApi(data)) }).then(d => fromApi<any>(d.project)),
  delete: (id: string) => request(`/projects/${id}`, { method: 'DELETE' }),
  addMember:    (id: string, user_id: string) => request(`/projects/${id}/members`, { method: 'POST', body: JSON.stringify({ user_id }) }),
  removeMember: (id: string, userId: string)  => request(`/projects/${id}/members/${userId}`, { method: 'DELETE' }),
}

// ─── Tasks ───────────────────────────────────────────────────────────────────
export const tasksApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return request<{ tasks: any[] }>(`/tasks${qs}`).then(d => d.tasks.map(taskFromApi))
  },
  get:    (id: string) => request<{ task: any }>(`/tasks/${id}`).then(d => taskFromApi(d.task)),
  create: (data: any)  => request<{ task: any }>('/tasks', { method: 'POST', body: JSON.stringify(taskToApi(data)) }).then(d => taskFromApi(d.task)),
  update: (id: string, data: any) => request<{ task: any }>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(taskToApi(data)) }).then(d => taskFromApi(d.task)),
  delete: (id: string) => request(`/tasks/${id}`, { method: 'DELETE' }),

  addSubtask:    (taskId: string, title: string) => request<{ subtask: any }>(`/tasks/${taskId}/subtasks`, { method: 'POST', body: JSON.stringify({ title }) }).then(d => fromApi<any>(d.subtask)),
  toggleSubtask: (taskId: string, subtaskId: string) => request<{ subtask: any }>(`/tasks/${taskId}/subtasks/${subtaskId}/toggle`, { method: 'PATCH' }).then(d => fromApi<any>(d.subtask)),
  deleteSubtask: (taskId: string, subtaskId: string) => request(`/tasks/${taskId}/subtasks/${subtaskId}`, { method: 'DELETE' }),

  getNotes: (taskId: string) => request<{ notes: any[] }>(`/tasks/${taskId}/notes`).then(d => d.notes.map(n => fromApi<any>(n))),
  addNote:  (taskId: string, content: string) => request<{ note: any }>(`/tasks/${taskId}/notes`, { method: 'POST', body: JSON.stringify({ content }) }).then(d => fromApi<any>(d.note)),
  deleteNote: (taskId: string, noteId: string) => request(`/tasks/${taskId}/notes/${noteId}`, { method: 'DELETE' }),
}

// ─── Users ───────────────────────────────────────────────────────────────────
export const usersApi = {
  list: () => request<{ users: any[] }>('/users').then(d => d.users.map(u => fromApi<any>(u))),
  get:  (id: string) => request<{ user: any }>(`/users/${id}`).then(d => fromApi<any>(d.user)),
  update: (id: string, data: any) => request<{ user: any }>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }).then(d => fromApi<any>(d.user)),
  getNotifications: () => request<{ notifications: any[] }>('/users/me/notifications').then(d => d.notifications.map(n => fromApi<any>(n))),
  markNotificationsRead: () => request('/users/me/notifications/read', { method: 'PATCH' }),
}

// ─── WebSocket ───────────────────────────────────────────────────────────────
export class TaskFlowWebSocket {
  private ws: WebSocket | null = null
  private handlers = new Map<string, ((data: any) => void)[]>()
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null
  private shouldReconnect = true

  connect(wsUrl: string) {
    const token = authApi.getToken()
    if (!token) return

    const url = `${wsUrl}?token=${token}`
    this.ws = new WebSocket(url)

    this.ws.onopen = () => {
      console.log('[WS] conectado')
      if (this.reconnectTimer) clearTimeout(this.reconnectTimer)
    }

    this.ws.onmessage = (ev) => {
      try {
        const { event, data } = JSON.parse(ev.data)
        const eventHandlers = this.handlers.get(event) ?? []
        eventHandlers.forEach(h => h(data))
        // También disparar wildcard
        const wildcards = this.handlers.get('*') ?? []
        wildcards.forEach(h => h({ event, data }))
      } catch { /* ignorar mensajes malformados */ }
    }

    this.ws.onclose = () => {
      if (this.shouldReconnect) {
        console.log('[WS] reconectando en 3s...')
        this.reconnectTimer = setTimeout(() => this.connect(wsUrl), 3000)
      }
    }

    this.ws.onerror = (err) => {
      console.error('[WS] error:', err)
    }
  }

  on(event: string, handler: (data: any) => void): () => void {
    const list = this.handlers.get(event) ?? []
    list.push(handler)
    this.handlers.set(event, list)
    return () => {
      this.handlers.set(event, (this.handlers.get(event) ?? []).filter(h => h !== handler))
    }
  }

  disconnect() {
    this.shouldReconnect = false
    this.ws?.close()
  }
}

export const wsClient = new TaskFlowWebSocket()
