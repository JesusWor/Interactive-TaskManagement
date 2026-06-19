export type Priority = 'low' | 'medium' | 'high' | 'critical'
export type TaskStatus = 'backlog' | 'todo' | 'in-progress' | 'review' | 'done'
export type ViewMode = 'list' | 'board' | 'calendar'
export type AppPage = 'dashboard' | 'tasks' | 'my-tasks'

export interface User {
  id: string
  name: string
  email: string
  initials: string
  color: string
  role: 'admin' | 'member' | 'viewer'
}

export interface Subtask {
  id: string
  title: string
  completed: boolean
  createdAt: string
}

export interface Note {
  id: string
  content: string
  authorId: string
  authorName: string
  authorColor: string
  authorInitials: string
  createdAt: string
}

export interface Task {
  id: string
  title: string
  description: string
  status: TaskStatus
  priority: Priority
  assigneeId: string | null
  projectId: string
  subtasks: Subtask[]
  notes: Note[]
  tags: string[]
  dueDate: string | null
  createdAt: string
  updatedAt: string
  order: number
}

export interface Project {
  id: string
  name: string
  description: string
  color: string
  icon: string
  memberIds: string[]
  createdAt: string
  ownerId: string
}

export interface Notification {
  id: string
  type: 'task_updated' | 'task_created' | 'task_deleted' | 'comment_added' | 'user_joined'
  message: string
  taskId?: string
  userId: string
  userName: string
  userColor: string
  timestamp: string
  read: boolean
}
