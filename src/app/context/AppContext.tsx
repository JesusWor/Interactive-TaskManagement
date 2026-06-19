import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react'
import type { User, Project, Task, Subtask, Note, Notification, ViewMode, AppPage } from '../types'
import { authApi, projectsApi, tasksApi, usersApi, wsClient } from '../services/api'

const WS_URL = (import.meta as any).env?.VITE_WS_URL ?? 'ws://localhost:3001/ws'

interface AppState {
  currentUser: User | null
  isAuthenticated: boolean
  isLoading: boolean
  users: User[]
  projects: Project[]
  tasks: Task[]
  selectedProjectId: string | null
  selectedTaskId: string | null
  viewMode: ViewMode
  currentPage: AppPage
  sidebarCollapsed: boolean
  notifications: Notification[]
  onlineUsers: string[]
}

type Action =
  | { type: 'LOGIN'; payload: User }
  | { type: 'LOGOUT' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'HYDRATE'; payload: { projects: Project[]; tasks: Task[]; users: User[]; notifications: Notification[] } }
  | { type: 'SET_PAGE'; payload: AppPage }
  | { type: 'SET_SELECTED_PROJECT'; payload: string | null }
  | { type: 'SET_SELECTED_TASK'; payload: string | null }
  | { type: 'SET_VIEW_MODE'; payload: ViewMode }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_TASK'; payload: Task } // crear o reemplazar tarea completa (viene del server)
  | { type: 'REMOVE_TASK'; payload: string }
  | { type: 'SET_SUBTASK'; payload: { taskId: string; subtask: Subtask } } // crear o actualizar
  | { type: 'REMOVE_SUBTASK'; payload: { taskId: string; subtaskId: string } }
  | { type: 'ADD_NOTE'; payload: { taskId: string; note: Note } }
  | { type: 'SET_PROJECT'; payload: Project } // crear o reemplazar proyecto completo
  | { type: 'REMOVE_PROJECT'; payload: string }
  | { type: 'ADD_NOTIFICATION'; payload: Notification }
  | { type: 'MARK_NOTIFICATIONS_READ' }
  | { type: 'SET_ONLINE_USERS'; payload: string[] }

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, currentUser: action.payload, isAuthenticated: true }
    case 'LOGOUT':
      return {
        ...state,
        currentUser: null,
        isAuthenticated: false,
        selectedProjectId: null,
        selectedTaskId: null,
        projects: [],
        tasks: [],
        notifications: [],
        onlineUsers: [],
      }
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload }
    case 'HYDRATE':
      return {
        ...state,
        projects: action.payload.projects,
        tasks: action.payload.tasks,
        users: action.payload.users,
        notifications: action.payload.notifications,
      }
    case 'SET_PAGE':
      return { ...state, currentPage: action.payload, selectedTaskId: null }
    case 'SET_SELECTED_PROJECT':
      return { ...state, selectedProjectId: action.payload, selectedTaskId: null, currentPage: 'tasks' }
    case 'SET_SELECTED_TASK':
      return { ...state, selectedTaskId: action.payload }
    case 'SET_VIEW_MODE':
      return { ...state, viewMode: action.payload }
    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed }

    case 'SET_TASK': {
      const exists = state.tasks.some(t => t.id === action.payload.id)
      return {
        ...state,
        tasks: exists
          ? state.tasks.map(t => (t.id === action.payload.id ? action.payload : t))
          : [...state.tasks, action.payload],
        selectedTaskId: state.selectedTaskId,
      }
    }
    case 'REMOVE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(t => t.id !== action.payload),
        selectedTaskId: state.selectedTaskId === action.payload ? null : state.selectedTaskId,
      }

    case 'SET_SUBTASK':
      return {
        ...state,
        tasks: state.tasks.map(t => {
          if (t.id !== action.payload.taskId) return t
          const exists = t.subtasks.some(st => st.id === action.payload.subtask.id)
          return {
            ...t,
            subtasks: exists
              ? t.subtasks.map(st => (st.id === action.payload.subtask.id ? action.payload.subtask : st))
              : [...t.subtasks, action.payload.subtask],
          }
        }),
      }
    case 'REMOVE_SUBTASK':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.payload.taskId
            ? { ...t, subtasks: t.subtasks.filter(st => st.id !== action.payload.subtaskId) }
            : t
        ),
      }
    case 'ADD_NOTE':
      return {
        ...state,
        tasks: state.tasks.map(t =>
          t.id === action.payload.taskId
            ? { ...t, notes: [...t.notes, action.payload.note] }
            : t
        ),
      }

    case 'SET_PROJECT': {
      const exists = state.projects.some(p => p.id === action.payload.id)
      return {
        ...state,
        projects: exists
          ? state.projects.map(p => (p.id === action.payload.id ? action.payload : p))
          : [...state.projects, action.payload],
      }
    }
    case 'REMOVE_PROJECT':
      return {
        ...state,
        projects: state.projects.filter(p => p.id !== action.payload),
        tasks: state.tasks.filter(t => t.projectId !== action.payload),
        selectedProjectId: state.selectedProjectId === action.payload ? null : state.selectedProjectId,
      }

    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [action.payload, ...state.notifications].slice(0, 50) }
    case 'MARK_NOTIFICATIONS_READ':
      return { ...state, notifications: state.notifications.map(n => ({ ...n, read: true })) }
    case 'SET_ONLINE_USERS':
      return { ...state, onlineUsers: action.payload }

    default:
      return state
  }
}

const initialState: AppState = {
  currentUser: null,
  isAuthenticated: false,
  isLoading: true,
  users: [],
  projects: [],
  tasks: [],
  selectedProjectId: null,
  selectedTaskId: null,
  viewMode: 'list',
  currentPage: 'dashboard',
  sidebarCollapsed: false,
  notifications: [],
  onlineUsers: [],
}

interface AppContextType {
  state: AppState
  login: (email: string, password: string) => Promise<boolean>
  logout: () => void
  setPage: (page: AppPage) => void
  setSelectedProject: (id: string | null) => void
  setSelectedTask: (id: string | null) => void
  setViewMode: (mode: ViewMode) => void
  toggleSidebar: () => void
  createTask: (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void
  updateTask: (id: string, changes: Partial<Task>) => void
  deleteTask: (id: string) => void
  toggleSubtask: (taskId: string, subtaskId: string) => void
  addNote: (taskId: string, content: string) => void
  addSubtask: (taskId: string, title: string) => void
  deleteSubtask: (taskId: string, subtaskId: string) => void
  createProject: (data: Omit<Project, 'id' | 'createdAt'>) => void
  updateProject: (id: string, changes: Partial<Project>) => void
  deleteProject: (id: string) => void
  markNotificationsRead: () => void
  getTasksByProject: (projectId: string | null) => Task[]
  getProjectById: (id: string) => Project | undefined
  getUserById: (id: string) => User | undefined
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  // Carga inicial de datos reales (proyectos, tareas, usuarios, notificaciones)
  const refreshAll = useCallback(async () => {
    try {
      const [projects, tasks, users, notifications] = await Promise.all([
        projectsApi.list(),
        tasksApi.list(),
        usersApi.list(),
        usersApi.getNotifications(),
      ])
      dispatch({ type: 'HYDRATE', payload: { projects, tasks, users, notifications } })
    } catch (err) {
      console.error('[AppContext] Error cargando datos iniciales:', err)
    }
  }, [])

  // Restaurar sesión al montar la app (si ya había un token guardado)
  useEffect(() => {
    let cancelled = false
    ;(async () => {
      if (!authApi.isAuthenticated()) {
        dispatch({ type: 'SET_LOADING', payload: false })
        return
      }
      try {
        const user = await authApi.me()
        if (cancelled) return
        dispatch({ type: 'LOGIN', payload: user })
        await refreshAll()
      } catch (err) {
        console.error('[AppContext] No se pudo restaurar la sesión:', err)
      } finally {
        if (!cancelled) dispatch({ type: 'SET_LOADING', payload: false })
      }
    })()
    return () => { cancelled = true }
  }, [refreshAll])

  // Conexión WebSocket en tiempo real (reemplaza la simulación con setInterval)
  // IMPORTANTE: ajusta estos nombres de evento para que coincidan exactamente
  // con lo que tu backend emite por WS.
  useEffect(() => {
    if (!state.isAuthenticated) return

    wsClient.connect(WS_URL)

    const unsubscribers = [
      wsClient.on('task_created', (task: Task) => dispatch({ type: 'SET_TASK', payload: task })),
      wsClient.on('task_updated', (task: Task) => dispatch({ type: 'SET_TASK', payload: task })),
      wsClient.on('task_deleted', (data: { id: string }) => dispatch({ type: 'REMOVE_TASK', payload: data.id })),
      wsClient.on('notification', (n: Notification) => dispatch({ type: 'ADD_NOTIFICATION', payload: n })),
      wsClient.on('presence', (data: { onlineUserIds: string[] }) => dispatch({ type: 'SET_ONLINE_USERS', payload: data.onlineUserIds })),
    ]

    return () => {
      unsubscribers.forEach(off => off())
      wsClient.disconnect()
    }
  }, [state.isAuthenticated])

  const login = useCallback(async (email: string, password: string): Promise<boolean> => {
    try {
      const user = await authApi.login(email, password)
      dispatch({ type: 'LOGIN', payload: user })
      await refreshAll()
      return true
    } catch (err) {
      console.error('[AppContext] Login fallido:', err)
      return false
    }
  }, [refreshAll])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      wsClient.disconnect()
      dispatch({ type: 'LOGOUT' })
    }
  }, [])

  const setPage = useCallback((page: AppPage) => dispatch({ type: 'SET_PAGE', payload: page }), [])
  const setSelectedProject = useCallback((id: string | null) => dispatch({ type: 'SET_SELECTED_PROJECT', payload: id }), [])
  const setSelectedTask = useCallback((id: string | null) => dispatch({ type: 'SET_SELECTED_TASK', payload: id }), [])
  const setViewMode = useCallback((mode: ViewMode) => dispatch({ type: 'SET_VIEW_MODE', payload: mode }), [])
  const toggleSidebar = useCallback(() => dispatch({ type: 'TOGGLE_SIDEBAR' }), [])

  const markNotificationsRead = useCallback(async () => {
    try {
      await usersApi.markNotificationsRead()
      dispatch({ type: 'MARK_NOTIFICATIONS_READ' })
    } catch (err) {
      console.error('[AppContext] Error marcando notificaciones como leídas:', err)
    }
  }, [])

  const createTask = useCallback(async (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    try {
      const task = await tasksApi.create(data)
      dispatch({ type: 'SET_TASK', payload: task })
    } catch (err) {
      console.error('[AppContext] Error creando tarea:', err)
    }
  }, [])

  const updateTask = useCallback(async (id: string, changes: Partial<Task>) => {
    try {
      const task = await tasksApi.update(id, changes)
      dispatch({ type: 'SET_TASK', payload: task })
    } catch (err) {
      console.error('[AppContext] Error actualizando tarea:', err)
    }
  }, [])

  const deleteTask = useCallback(async (id: string) => {
    try {
      await tasksApi.delete(id)
      dispatch({ type: 'REMOVE_TASK', payload: id })
    } catch (err) {
      console.error('[AppContext] Error eliminando tarea:', err)
    }
  }, [])

  const toggleSubtask = useCallback(async (taskId: string, subtaskId: string) => {
    try {
      const subtask = await tasksApi.toggleSubtask(taskId, subtaskId)
      dispatch({ type: 'SET_SUBTASK', payload: { taskId, subtask } })
    } catch (err) {
      console.error('[AppContext] Error actualizando subtarea:', err)
    }
  }, [])

  const addNote = useCallback(async (taskId: string, content: string) => {
    try {
      const note = await tasksApi.addNote(taskId, content)
      dispatch({ type: 'ADD_NOTE', payload: { taskId, note } })
    } catch (err) {
      console.error('[AppContext] Error agregando nota:', err)
    }
  }, [])

  const addSubtask = useCallback(async (taskId: string, title: string) => {
    try {
      const subtask = await tasksApi.addSubtask(taskId, title)
      dispatch({ type: 'SET_SUBTASK', payload: { taskId, subtask } })
    } catch (err) {
      console.error('[AppContext] Error agregando subtarea:', err)
    }
  }, [])

  const deleteSubtask = useCallback(async (taskId: string, subtaskId: string) => {
    try {
      await tasksApi.deleteSubtask(taskId, subtaskId)
      dispatch({ type: 'REMOVE_SUBTASK', payload: { taskId, subtaskId } })
    } catch (err) {
      console.error('[AppContext] Error eliminando subtarea:', err)
    }
  }, [])

  const createProject = useCallback(async (data: Omit<Project, 'id' | 'createdAt'>) => {
    try {
      const project = await projectsApi.create(data)
      dispatch({ type: 'SET_PROJECT', payload: project })
    } catch (err) {
      console.error('[AppContext] Error creando proyecto:', err)
    }
  }, [])

  const updateProject = useCallback(async (id: string, changes: Partial<Project>) => {
    try {
      const project = await projectsApi.update(id, changes)
      dispatch({ type: 'SET_PROJECT', payload: project })
    } catch (err) {
      console.error('[AppContext] Error actualizando proyecto:', err)
    }
  }, [])

  const deleteProject = useCallback(async (id: string) => {
    try {
      await projectsApi.delete(id)
      dispatch({ type: 'REMOVE_PROJECT', payload: id })
    } catch (err) {
      console.error('[AppContext] Error eliminando proyecto:', err)
    }
  }, [])

  const getTasksByProject = useCallback((projectId: string | null): Task[] => {
    if (!projectId) return state.tasks
    return state.tasks.filter(t => t.projectId === projectId)
  }, [state.tasks])

  const getProjectById = useCallback((id: string) => state.projects.find(p => p.id === id), [state.projects])
  const getUserById = useCallback((id: string) => state.users.find(u => u.id === id), [state.users])

  return (
    <AppContext.Provider value={{
      state, login, logout, setPage, setSelectedProject, setSelectedTask, setViewMode,
      toggleSidebar, createTask, updateTask, deleteTask, toggleSubtask, addNote, addSubtask,
      deleteSubtask, createProject, updateProject, deleteProject, markNotificationsRead,
      getTasksByProject, getProjectById, getUserById,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}