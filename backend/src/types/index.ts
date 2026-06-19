export type TaskStatus = 'backlog' | 'todo' | 'in-progress' | 'review' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical'
export type UserRole = 'admin' | 'member' | 'viewer'
export type NotificationType = 'task_updated' | 'task_created' | 'task_deleted' | 'comment_added' | 'user_joined'

export interface User {
  id: string
  name: string
  email: string
  initials: string
  color: string
  role: UserRole
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  name: string
  description: string | null
  color: string
  icon: string
  owner_id: string
  created_at: string
  updated_at: string
  member_ids?: string[]
  task_total?: number
  task_done?: number
}

export interface Task {
  id: string
  title: string
  description: string | null
  status: TaskStatus
  priority: TaskPriority
  assignee_id: string | null
  project_id: string
  due_date: string | null
  sort_order: number
  created_by: string
  created_at: string
  updated_at: string
  tags?: string[]
  subtasks?: Subtask[]
  notes?: Note[]
  subtask_total?: number
  subtask_done?: number
  progress_pct?: number
}

export interface Subtask {
  id: string
  task_id: string
  title: string
  completed: boolean
  sort_order: number
  created_at: string
  updated_at: string
}

export interface Note {
  id: string
  task_id: string
  author_id: string
  content: string
  created_at: string
  updated_at: string
  author?: Pick<User, 'id' | 'name' | 'initials' | 'color'>
}

export interface Notification {
  id: string
  user_id: string
  actor_id: string
  type: NotificationType
  message: string
  task_id: string | null
  is_read: boolean
  created_at: string
  actor?: Pick<User, 'id' | 'name' | 'initials' | 'color'>
}

export interface JwtPayload {
  userId: string
  email: string
  role: UserRole
  iat?: number
  exp?: number
}

// WebSocket message types
export type WsEvent =
  | { event: 'task:created';  data: Task }
  | { event: 'task:updated';  data: Task }
  | { event: 'task:deleted';  data: { id: string; project_id: string } }
  | { event: 'subtask:toggled'; data: { task_id: string; subtask_id: string; completed: boolean } }
  | { event: 'note:created';  data: Note & { task_id: string } }
  | { event: 'user:joined';   data: { user_id: string; name: string } }
  | { event: 'user:left';     data: { user_id: string } }
  | { event: 'presence';      data: { online_user_ids: string[] } }
  | { event: 'error';         data: { message: string } }
