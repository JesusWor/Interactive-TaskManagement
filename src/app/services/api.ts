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

// ─── Projects ────────────────────────────────────────────────────────────────
export const projectsApi = {
  list: () => request<{ projects: any[] }>('/projects').then(d => d.projects),
  get:  (id: string) => request<{ project: any }>(`/projects/${id}`).then(d => d.project),
  create: (data: any) => request<{ project: any }>('/projects', { method: 'POST', body: JSON.stringify(data) }).then(d => d.project),
  update: (id: string, data: any) => request<{ project: any }>(`/projects/${id}`, { method: 'PATCH', body: JSON.stringify(data) }).then(d => d.project),
  delete: (id: string) => request(`/projects/${id}`, { method: 'DELETE' }),
  addMember:    (id: string, user_id: string) => request(`/projects/${id}/members`, { method: 'POST', body: JSON.stringify({ user_id }) }),
  removeMember: (id: string, userId: string)  => request(`/projects/${id}/members/${userId}`, { method: 'DELETE' }),
}

// ─── Tasks ───────────────────────────────────────────────────────────────────
export const tasksApi = {
  list: (params?: Record<string, string>) => {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return request<{ tasks: any[] }>(`/tasks${qs}`).then(d => d.tasks)
  },
  get:    (id: string) => request<{ task: any }>(`/tasks/${id}`).then(d => d.task),
  create: (data: any)  => request<{ task: any }>('/tasks', { method: 'POST', body: JSON.stringify(data) }).then(d => d.task),
  update: (id: string, data: any) => request<{ task: any }>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(data) }).then(d => d.task),
  delete: (id: string) => request(`/tasks/${id}`, { method: 'DELETE' }),

  // Subtasks
  addSubtask:    (taskId: string, title: string) => request<{ subtask: any }>(`/tasks/${taskId}/subtasks`, { method: 'POST', body: JSON.stringify({ title }) }).then(d => d.subtask),
  toggleSubtask: (taskId: string, subtaskId: string) => request<{ subtask: any }>(`/tasks/${taskId}/subtasks/${subtaskId}/toggle`, { method: 'PATCH' }).then(d => d.subtask),
  deleteSubtask: (taskId: string, subtaskId: string) => request(`/tasks/${taskId}/subtasks/${subtaskId}`, { method: 'DELETE' }),

  // Notes
  getNotes: (taskId: string) => request<{ notes: any[] }>(`/tasks/${taskId}/notes`).then(d => d.notes),
  addNote:  (taskId: string, content: string) => request<{ note: any }>(`/tasks/${taskId}/notes`, { method: 'POST', body: JSON.stringify({ content }) }).then(d => d.note),
  deleteNote: (taskId: string, noteId: string) => request(`/tasks/${taskId}/notes/${noteId}`, { method: 'DELETE' }),
}

// ─── Users ───────────────────────────────────────────────────────────────────
export const usersApi = {
  list: () => request<{ users: any[] }>('/users').then(d => d.users),
  get:  (id: string) => request<{ user: any }>(`/users/${id}`).then(d => d.user),
  update: (id: string, data: any) => request<{ user: any }>(`/users/${id}`, { method: 'PATCH', body: JSON.stringify(data) }).then(d => d.user),
  getNotifications: () => request<{ notifications: any[] }>('/users/me/notifications').then(d => d.notifications),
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
