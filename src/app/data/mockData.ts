import type { User, Project, Task, Notification } from '../types'

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alex Martinez', email: 'alex@taskflow.io', initials: 'AM', color: '#4f46e5', role: 'admin' },
  { id: 'u2', name: 'Sarah Chen', email: 'sarah@taskflow.io', initials: 'SC', color: '#10b981', role: 'member' },
  { id: 'u3', name: 'Mike Johnson', email: 'mike@taskflow.io', initials: 'MJ', color: '#f59e0b', role: 'member' },
  { id: 'u4', name: 'Emma Wilson', email: 'emma@taskflow.io', initials: 'EW', color: '#ef4444', role: 'member' },
  { id: 'u5', name: 'Carlos Ruiz', email: 'carlos@taskflow.io', initials: 'CR', color: '#8b5cf6', role: 'viewer' },
]

export const MOCK_CREDENTIALS: Record<string, string> = {
  'alex@taskflow.io': 'password123',
  'sarah@taskflow.io': 'password123',
  'mike@taskflow.io': 'password123',
  'emma@taskflow.io': 'password123',
  'carlos@taskflow.io': 'password123',
}

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'p1', name: 'Frontend Redesign', description: 'Complete overhaul of the web application UI',
    color: '#4f46e5', icon: 'Monitor', memberIds: ['u1', 'u2', 'u3'],
    createdAt: '2025-01-10T09:00:00Z', ownerId: 'u1',
  },
  {
    id: 'p2', name: 'Backend API v2', description: 'RESTful API redesign with GraphQL layer',
    color: '#10b981', icon: 'Server', memberIds: ['u1', 'u3', 'u4'],
    createdAt: '2025-01-15T09:00:00Z', ownerId: 'u1',
  },
  {
    id: 'p3', name: 'Mobile App', description: 'iOS and Android native applications',
    color: '#f59e0b', icon: 'Smartphone', memberIds: ['u2', 'u4', 'u5'],
    createdAt: '2025-02-01T09:00:00Z', ownerId: 'u2',
  },
  {
    id: 'p4', name: 'DevOps Pipeline', description: 'CI/CD pipeline and infrastructure automation',
    color: '#ef4444', icon: 'GitBranch', memberIds: ['u1', 'u3', 'u5'],
    createdAt: '2025-02-10T09:00:00Z', ownerId: 'u3',
  },
]

export const MOCK_TASKS: Task[] = [
  // p1 - Frontend Redesign
  {
    id: 't1', title: 'Design system audit', description: 'Audit current design system and identify inconsistencies across components. Document all deviations and create a standardization plan.',
    status: 'done', priority: 'high', assigneeId: 'u2', projectId: 'p1',
    tags: ['design', 'audit'], dueDate: '2025-06-10', order: 1,
    createdAt: '2025-06-01T10:00:00Z', updatedAt: '2025-06-09T14:00:00Z',
    subtasks: [
      { id: 'st1', title: 'Audit button components', completed: true, createdAt: '2025-06-01T10:00:00Z' },
      { id: 'st2', title: 'Audit form elements', completed: true, createdAt: '2025-06-01T10:00:00Z' },
      { id: 'st3', title: 'Audit typography scale', completed: true, createdAt: '2025-06-01T10:00:00Z' },
      { id: 'st4', title: 'Write audit report', completed: true, createdAt: '2025-06-01T10:00:00Z' },
    ],
    notes: [
      { id: 'n1', content: 'Found 47 inconsistencies in button sizing across 12 components. Prioritizing the most visible ones.', authorId: 'u2', authorName: 'Sarah Chen', authorColor: '#10b981', authorInitials: 'SC', createdAt: '2025-06-08T11:30:00Z' },
    ],
  },
  {
    id: 't2', title: 'Implement dark mode', description: 'Add full dark mode support using CSS custom properties and a theme toggle component.',
    status: 'in-progress', priority: 'medium', assigneeId: 'u1', projectId: 'p1',
    tags: ['feature', 'ui'], dueDate: '2025-06-20', order: 2,
    createdAt: '2025-06-05T10:00:00Z', updatedAt: '2025-06-11T09:00:00Z',
    subtasks: [
      { id: 'st5', title: 'Define dark color palette', completed: true, createdAt: '2025-06-05T10:00:00Z' },
      { id: 'st6', title: 'Update CSS custom properties', completed: true, createdAt: '2025-06-05T10:00:00Z' },
      { id: 'st7', title: 'Build theme toggle component', completed: false, createdAt: '2025-06-05T10:00:00Z' },
      { id: 'st8', title: 'Test all pages in dark mode', completed: false, createdAt: '2025-06-05T10:00:00Z' },
      { id: 'st9', title: 'Fix contrast issues', completed: false, createdAt: '2025-06-05T10:00:00Z' },
    ],
    notes: [
      { id: 'n2', content: 'The sidebar dark mode looks great. Main concern is chart readability in dark backgrounds.', authorId: 'u1', authorName: 'Alex Martinez', authorColor: '#4f46e5', authorInitials: 'AM', createdAt: '2025-06-10T15:00:00Z' },
    ],
  },
  {
    id: 't3', title: 'Responsive layout fixes', description: 'Fix layout breakpoints for tablet (768px-1024px) viewport range. Sidebar collapses incorrectly on iPad.',
    status: 'review', priority: 'high', assigneeId: 'u3', projectId: 'p1',
    tags: ['bug', 'responsive'], dueDate: '2025-06-15', order: 3,
    createdAt: '2025-06-07T10:00:00Z', updatedAt: '2025-06-11T12:00:00Z',
    subtasks: [
      { id: 'st10', title: 'Fix sidebar collapse at 768px', completed: true, createdAt: '2025-06-07T10:00:00Z' },
      { id: 'st11', title: 'Fix card grid on tablets', completed: true, createdAt: '2025-06-07T10:00:00Z' },
      { id: 'st12', title: 'Test on actual devices', completed: false, createdAt: '2025-06-07T10:00:00Z' },
    ],
    notes: [],
  },
  {
    id: 't4', title: 'Accessibility audit (WCAG 2.1)', description: 'Full accessibility audit following WCAG 2.1 AA guidelines. Fix all critical and high severity issues.',
    status: 'todo', priority: 'critical', assigneeId: 'u2', projectId: 'p1',
    tags: ['accessibility', 'audit'], dueDate: '2025-06-25', order: 4,
    createdAt: '2025-06-08T10:00:00Z', updatedAt: '2025-06-08T10:00:00Z',
    subtasks: [
      { id: 'st13', title: 'Color contrast check', completed: false, createdAt: '2025-06-08T10:00:00Z' },
      { id: 'st14', title: 'Keyboard navigation test', completed: false, createdAt: '2025-06-08T10:00:00Z' },
      { id: 'st15', title: 'Screen reader compatibility', completed: false, createdAt: '2025-06-08T10:00:00Z' },
      { id: 'st16', title: 'ARIA labels audit', completed: false, createdAt: '2025-06-08T10:00:00Z' },
    ],
    notes: [],
  },
  {
    id: 't5', title: 'Performance optimization pass', description: 'Audit bundle size and implement code splitting, lazy loading, and image optimization.',
    status: 'backlog', priority: 'medium', assigneeId: null, projectId: 'p1',
    tags: ['performance'], dueDate: null, order: 5,
    createdAt: '2025-06-09T10:00:00Z', updatedAt: '2025-06-09T10:00:00Z',
    subtasks: [],
    notes: [],
  },
  // p2 - Backend API v2
  {
    id: 't6', title: 'GraphQL schema design', description: 'Design the GraphQL schema for the new API layer. Cover all entities: users, projects, tasks, comments.',
    status: 'done', priority: 'critical', assigneeId: 'u1', projectId: 'p2',
    tags: ['graphql', 'backend'], dueDate: '2025-06-05', order: 1,
    createdAt: '2025-05-20T10:00:00Z', updatedAt: '2025-06-05T16:00:00Z',
    subtasks: [
      { id: 'st17', title: 'User schema', completed: true, createdAt: '2025-05-20T10:00:00Z' },
      { id: 'st18', title: 'Task schema with subtasks', completed: true, createdAt: '2025-05-20T10:00:00Z' },
      { id: 'st19', title: 'Subscription types', completed: true, createdAt: '2025-05-20T10:00:00Z' },
    ],
    notes: [
      { id: 'n3', content: 'Schema reviewed and approved by team. Moving to implementation phase.', authorId: 'u1', authorName: 'Alex Martinez', authorColor: '#4f46e5', authorInitials: 'AM', createdAt: '2025-06-04T10:00:00Z' },
    ],
  },
  {
    id: 't7', title: 'JWT authentication middleware', description: 'Implement JWT token validation, refresh token rotation, and role-based access control.',
    status: 'in-progress', priority: 'critical', assigneeId: 'u4', projectId: 'p2',
    tags: ['auth', 'security'], dueDate: '2025-06-18', order: 2,
    createdAt: '2025-06-06T10:00:00Z', updatedAt: '2025-06-11T11:00:00Z',
    subtasks: [
      { id: 'st20', title: 'Access token validation', completed: true, createdAt: '2025-06-06T10:00:00Z' },
      { id: 'st21', title: 'Refresh token rotation', completed: true, createdAt: '2025-06-06T10:00:00Z' },
      { id: 'st22', title: 'RBAC middleware', completed: false, createdAt: '2025-06-06T10:00:00Z' },
      { id: 'st23', title: 'Rate limiting', completed: false, createdAt: '2025-06-06T10:00:00Z' },
    ],
    notes: [],
  },
  {
    id: 't8', title: 'Database migration scripts', description: 'Write Drizzle ORM migration scripts to move from PostgreSQL 14 to 16 schema.',
    status: 'todo', priority: 'high', assigneeId: 'u3', projectId: 'p2',
    tags: ['database', 'migration'], dueDate: '2025-06-22', order: 3,
    createdAt: '2025-06-08T10:00:00Z', updatedAt: '2025-06-08T10:00:00Z',
    subtasks: [
      { id: 'st24', title: 'Schema diff analysis', completed: false, createdAt: '2025-06-08T10:00:00Z' },
      { id: 'st25', title: 'Write migration files', completed: false, createdAt: '2025-06-08T10:00:00Z' },
      { id: 'st26', title: 'Test in staging', completed: false, createdAt: '2025-06-08T10:00:00Z' },
    ],
    notes: [],
  },
  {
    id: 't9', title: 'WebSocket event system', description: 'Implement real-time event broadcasting for task updates, comments, and user presence.',
    status: 'backlog', priority: 'medium', assigneeId: null, projectId: 'p2',
    tags: ['websocket', 'realtime'], dueDate: null, order: 4,
    createdAt: '2025-06-09T10:00:00Z', updatedAt: '2025-06-09T10:00:00Z',
    subtasks: [],
    notes: [],
  },
  // p3 - Mobile App
  {
    id: 't10', title: 'iOS navigation structure', description: 'Implement tab bar navigation and stack navigation for main app flows.',
    status: 'in-progress', priority: 'high', assigneeId: 'u2', projectId: 'p3',
    tags: ['ios', 'navigation'], dueDate: '2025-06-19', order: 1,
    createdAt: '2025-06-04T10:00:00Z', updatedAt: '2025-06-10T14:00:00Z',
    subtasks: [
      { id: 'st27', title: 'Tab bar setup', completed: true, createdAt: '2025-06-04T10:00:00Z' },
      { id: 'st28', title: 'Stack navigators', completed: true, createdAt: '2025-06-04T10:00:00Z' },
      { id: 'st29', title: 'Deep linking', completed: false, createdAt: '2025-06-04T10:00:00Z' },
    ],
    notes: [],
  },
  {
    id: 't11', title: 'Push notification integration', description: 'Set up Firebase Cloud Messaging for iOS and Android push notifications.',
    status: 'todo', priority: 'medium', assigneeId: 'u5', projectId: 'p3',
    tags: ['notifications', 'firebase'], dueDate: '2025-06-28', order: 2,
    createdAt: '2025-06-08T10:00:00Z', updatedAt: '2025-06-08T10:00:00Z',
    subtasks: [],
    notes: [],
  },
  // p4 - DevOps
  {
    id: 't12', title: 'GitHub Actions CI pipeline', description: 'Set up automated testing, building, and deployment pipeline for all environments.',
    status: 'done', priority: 'critical', assigneeId: 'u3', projectId: 'p4',
    tags: ['ci', 'automation'], dueDate: '2025-06-08', order: 1,
    createdAt: '2025-05-28T10:00:00Z', updatedAt: '2025-06-08T18:00:00Z',
    subtasks: [
      { id: 'st30', title: 'Test workflow', completed: true, createdAt: '2025-05-28T10:00:00Z' },
      { id: 'st31', title: 'Build workflow', completed: true, createdAt: '2025-05-28T10:00:00Z' },
      { id: 'st32', title: 'Deploy to staging', completed: true, createdAt: '2025-05-28T10:00:00Z' },
      { id: 'st33', title: 'Deploy to production', completed: true, createdAt: '2025-05-28T10:00:00Z' },
    ],
    notes: [
      { id: 'n4', content: 'Pipeline is running at 4m 32s average. Well within the 10 minute target.', authorId: 'u3', authorName: 'Mike Johnson', authorColor: '#f59e0b', authorInitials: 'MJ', createdAt: '2025-06-08T18:00:00Z' },
    ],
  },
  {
    id: 't13', title: 'Kubernetes deployment manifests', description: 'Write K8s manifests for all microservices including HPA, resource limits, and health probes.',
    status: 'review', priority: 'high', assigneeId: 'u1', projectId: 'p4',
    tags: ['kubernetes', 'infrastructure'], dueDate: '2025-06-16', order: 2,
    createdAt: '2025-06-06T10:00:00Z', updatedAt: '2025-06-11T10:00:00Z',
    subtasks: [
      { id: 'st34', title: 'Deployment manifests', completed: true, createdAt: '2025-06-06T10:00:00Z' },
      { id: 'st35', title: 'Service + Ingress configs', completed: true, createdAt: '2025-06-06T10:00:00Z' },
      { id: 'st36', title: 'HPA configuration', completed: true, createdAt: '2025-06-06T10:00:00Z' },
      { id: 'st37', title: 'Security policies', completed: false, createdAt: '2025-06-06T10:00:00Z' },
    ],
    notes: [],
  },
  {
    id: 't14', title: 'Monitoring & alerting setup', description: 'Configure Prometheus, Grafana dashboards, and PagerDuty alert rules for production.',
    status: 'todo', priority: 'high', assigneeId: 'u5', projectId: 'p4',
    tags: ['monitoring', 'alerting'], dueDate: '2025-06-24', order: 3,
    createdAt: '2025-06-09T10:00:00Z', updatedAt: '2025-06-09T10:00:00Z',
    subtasks: [],
    notes: [],
  },
]

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: 'notif1', type: 'task_updated', message: 'updated "Implement dark mode" status to In Progress',
    taskId: 't2', userId: 'u1', userName: 'Alex Martinez', userColor: '#4f46e5',
    timestamp: new Date(Date.now() - 5 * 60000).toISOString(), read: false,
  },
  {
    id: 'notif2', type: 'comment_added', message: 'added a comment to "Design system audit"',
    taskId: 't1', userId: 'u2', userName: 'Sarah Chen', userColor: '#10b981',
    timestamp: new Date(Date.now() - 18 * 60000).toISOString(), read: false,
  },
  {
    id: 'notif3', type: 'task_created', message: 'created "Monitoring & alerting setup"',
    taskId: 't14', userId: 'u3', userName: 'Mike Johnson', userColor: '#f59e0b',
    timestamp: new Date(Date.now() - 47 * 60000).toISOString(), read: true,
  },
]
