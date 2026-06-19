/**
 * Configuración centralizada de status/priority.
 *
 * Antes esto estaba duplicado (con pequeñas inconsistencias) en:
 * TaskDetail.tsx, TaskListView.tsx, MyTasksView.tsx, TaskBoardView.tsx,
 * CreateTaskModal.tsx y CalendarView.tsx. Cualquier cambio de color/label
 * ahora se hace en un solo lugar.
 */
import type { TaskStatus, Priority } from '../types'

export const STATUSES: TaskStatus[] = ['backlog', 'todo', 'in-progress', 'review', 'done']
export const PRIORITIES: Priority[] = ['low', 'medium', 'high', 'critical']

export const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; bg: string }> = {
  backlog: { label: 'Backlog', color: '#9ca3af', bg: '#f9fafb' },
  todo: { label: 'To Do', color: '#6b7280', bg: '#f3f4f6' },
  'in-progress': { label: 'In Progress', color: '#3b82f6', bg: '#eff6ff' },
  review: { label: 'Review', color: '#f59e0b', bg: '#fffbeb' },
  done: { label: 'Done', color: '#10b981', bg: '#f0fdf4' },
}

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string; bg: string }> = {
  low: { label: 'Low', color: '#10b981', bg: '#f0fdf4' },
  medium: { label: 'Medium', color: '#3b82f6', bg: '#eff6ff' },
  high: { label: 'High', color: '#f59e0b', bg: '#fffbeb' },
  critical: { label: 'Critical', color: '#ef4444', bg: '#fef2f2' },
}

// Forma de array usada por los <select> (CreateTaskModal, filtros, etc.)
export const STATUS_OPTIONS = STATUSES.map(value => ({
  value,
  label: STATUS_CONFIG[value].label,
  color: STATUS_CONFIG[value].color,
}))

export const PRIORITY_OPTIONS = PRIORITIES.map(value => ({
  value,
  label: PRIORITY_CONFIG[value].label,
  color: PRIORITY_CONFIG[value].color,
}))
