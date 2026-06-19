import { useState, useMemo } from 'react'
import {
  ChevronDown, ChevronRight, MoreHorizontal, Trash2, Edit2, CheckCircle2, Circle,
  Flag, Calendar, User, ChevronUp, Filter, ArrowUpDown,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { Task, TaskStatus, Priority } from '../../types'
import { format } from 'date-fns'
import { STATUS_CONFIG, PRIORITY_CONFIG, STATUSES } from '../constant/taskConfig'

function TaskRow({ task, onSelect, onDelete }: { task: Task; onSelect: (id: string) => void; onDelete: (id: string) => void }) {
  const { state, updateTask, toggleSubtask } = useApp()
  const { users } = state
  const [showMenu, setShowMenu] = useState(false)
  const assignee = task.assigneeId ? users.find(u => u.id === task.assigneeId) : null

  const subtaskProgress = task.subtasks.length > 0
    ? Math.round((task.subtasks.filter(s => s.completed).length / task.subtasks.length) * 100)
    : null

  const statusConf = STATUS_CONFIG[task.status]
  const priorityConf = PRIORITY_CONFIG[task.priority]
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'

  const cycleStatus = (e: React.MouseEvent) => {
    e.stopPropagation()
    const idx = STATUSES.indexOf(task.status)
    const next = STATUSES[(idx + 1) % STATUSES.length]
    updateTask(task.id, { status: next })
  }

  return (
    <div
      className="group flex items-center gap-3 px-4 py-2.5 cursor-pointer transition-colors"
      style={{ borderBottom: '1px solid var(--border)' }}
      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(79,70,229,0.025)' }}
      onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
      onClick={() => onSelect(task.id)}
    >
      {/* Status dot / complete toggle */}
      <button
        onClick={cycleStatus}
        className="flex-shrink-0 transition-transform hover:scale-110"
        title={`Status: ${statusConf.label}`}
      >
        {task.status === 'done'
          ? <CheckCircle2 size={17} style={{ color: '#10b981' }} />
          : <Circle size={17} style={{ color: statusConf.color }} />
        }
      </button>

      {/* Title + subtask progress */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span style={{
            fontSize: '13px',
            fontWeight: 500,
            color: task.status === 'done' ? 'var(--muted-foreground)' : 'var(--foreground)',
            textDecoration: task.status === 'done' ? 'line-through' : 'none',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {task.title}
          </span>
          {task.tags.length > 0 && task.tags.slice(0, 2).map(tag => (
            <span key={tag} className="px-1.5 py-0.5 rounded" style={{
              fontSize: '10px', background: 'var(--muted)', color: 'var(--muted-foreground)', fontWeight: 500,
            }}>
              {tag}
            </span>
          ))}
        </div>
        {subtaskProgress !== null && (
          <div className="flex items-center gap-2 mt-1">
            <div className="w-20 h-1 rounded-full overflow-hidden" style={{ background: 'var(--muted)' }}>
              <div className="h-full rounded-full transition-all" style={{
                width: `${subtaskProgress}%`,
                background: subtaskProgress === 100 ? '#10b981' : '#4f46e5',
              }} />
            </div>
            <span style={{ fontSize: '10px', color: 'var(--muted-foreground)' }}>
              {task.subtasks.filter(s => s.completed).length}/{task.subtasks.length}
            </span>
          </div>
        )}
      </div>

      {/* Priority */}
      <div className="hidden sm:flex items-center" style={{ width: 70 }}>
        <Flag size={11} style={{ color: priorityConf.color, marginRight: 4 }} />
        <span style={{ fontSize: '11px', color: priorityConf.color, fontWeight: 500 }}>{priorityConf.label}</span>
      </div>

      {/* Status badge */}
      <div className="hidden md:flex" style={{ width: 90 }}>
        <span className="px-2 py-0.5 rounded" style={{
          fontSize: '11px', fontWeight: 500, background: statusConf.bg, color: statusConf.color,
        }}>
          {statusConf.label}
        </span>
      </div>

      {/* Due date */}
      <div className="hidden lg:flex items-center gap-1" style={{ width: 90 }}>
        {task.dueDate ? (
          <>
            <Calendar size={11} style={{ color: isOverdue ? '#ef4444' : 'var(--muted-foreground)', flexShrink: 0 }} />
            <span style={{ fontSize: '11px', color: isOverdue ? '#ef4444' : 'var(--muted-foreground)', fontWeight: isOverdue ? 600 : 400 }}>
              {format(new Date(task.dueDate), 'MMM d')}
            </span>
          </>
        ) : (
          <span style={{ fontSize: '11px', color: 'var(--muted-foreground)' }}>—</span>
        )}
      </div>

      {/* Assignee */}
      <div className="hidden lg:flex items-center" style={{ width: 28 }}>
        {assignee ? (
          <div title={assignee.name} className="w-6 h-6 rounded-full flex items-center justify-center"
            style={{ background: assignee.color, fontSize: '9px', color: '#fff', fontWeight: 700 }}>
            {assignee.initials}
          </div>
        ) : (
          <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: 'var(--muted)' }}>
            <User size={10} style={{ color: 'var(--muted-foreground)' }} />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="relative opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
        <button
          className="p-1 rounded hover:bg-accent"
          style={{ color: 'var(--muted-foreground)' }}
          onClick={() => setShowMenu(!showMenu)}
        >
          <MoreHorizontal size={14} />
        </button>
        {showMenu && (
          <div
            className="absolute right-0 top-full mt-1 rounded-lg overflow-hidden z-20"
            style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', width: 160, minWidth: 'max-content' }}
          >
            {([
              ['backlog', 'Set Backlog'],
              ['todo', 'Set To Do'],
              ['in-progress', 'Set In Progress'],
              ['review', 'Set Review'],
              ['done', 'Set Done'],
            ] as [TaskStatus, string][]).map(([st, label]) => (
              <button key={st} onClick={() => { updateTask(task.id, { status: st }); setShowMenu(false) }}
                className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-accent"
                style={{ fontSize: '12px', color: task.status === st ? STATUS_CONFIG[st].color : 'var(--foreground)', fontWeight: task.status === st ? 600 : 400 }}>
                <span className="w-2 h-2 rounded-full" style={{ background: STATUS_CONFIG[st].color }} />
                {label}
              </button>
            ))}
            <div style={{ height: '1px', background: 'var(--border)', margin: '2px 0' }} />
            <button onClick={() => { onDelete(task.id); setShowMenu(false) }}
              className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-red-50"
              style={{ fontSize: '12px', color: '#ef4444' }}>
              <Trash2 size={12} /> Delete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

type SortField = 'priority' | 'dueDate' | 'status' | 'title'

export function TaskListView({ onCreateTask }: { onCreateTask: () => void }) {
  const { state, setSelectedTask, deleteTask } = useApp()
  const { selectedProjectId, tasks, projects } = state

  const [groupByStatus, setGroupByStatus] = useState(true)
  const [filterStatus, setFilterStatus] = useState<TaskStatus | 'all'>('all')
  const [filterPriority, setFilterPriority] = useState<Priority | 'all'>('all')
  const [sortField, setSortField] = useState<SortField>('priority')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [collapsedGroups, setCollapsedGroups] = useState<Set<string>>(new Set())
  const [showFilters, setShowFilters] = useState(false)

  const filteredTasks = useMemo(() => {
    let list = selectedProjectId ? tasks.filter(t => t.projectId === selectedProjectId) : tasks
    if (filterStatus !== 'all') list = list.filter(t => t.status === filterStatus)
    if (filterPriority !== 'all') list = list.filter(t => t.priority === filterPriority)
    return list
  }, [tasks, selectedProjectId, filterStatus, filterPriority])

  const PRIORITY_ORDER: Record<Priority, number> = { critical: 4, high: 3, medium: 2, low: 1 }
  const STATUS_ORDER: Record<TaskStatus, number> = { backlog: 1, todo: 2, 'in-progress': 3, review: 4, done: 5 }

  const sortedTasks = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      let cmp = 0
      if (sortField === 'priority') cmp = (PRIORITY_ORDER[a.priority] ?? 0) - (PRIORITY_ORDER[b.priority] ?? 0)
      else if (sortField === 'status') cmp = (STATUS_ORDER[a.status] ?? 0) - (STATUS_ORDER[b.status] ?? 0)
      else if (sortField === 'dueDate') {
        if (!a.dueDate && !b.dueDate) cmp = 0
        else if (!a.dueDate) cmp = 1
        else if (!b.dueDate) cmp = -1
        else cmp = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
      }
      else if (sortField === 'title') cmp = a.title.localeCompare(b.title)
      return sortDir === 'desc' ? -cmp : cmp
    })
  }, [filteredTasks, sortField, sortDir])

  const grouped = useMemo(() => {
    if (!groupByStatus) return [{ status: null, tasks: sortedTasks }]
    return STATUSES.map(s => ({
      status: s,
      tasks: sortedTasks.filter(t => t.status === s),
    })).filter(g => g.tasks.length > 0 || filterStatus === 'all')
  }, [sortedTasks, groupByStatus, filterStatus])

  const toggleGroup = (key: string) => {
    setCollapsedGroups(prev => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const toggleSort = (field: SortField) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('desc') }
  }

  const project = selectedProjectId ? projects.find(p => p.id === selectedProjectId) : null

  return (
    <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 py-3 sticky top-0 z-10" style={{ background: 'var(--background)', borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2 flex-1">
          {project && <div className="w-3 h-3 rounded-sm" style={{ background: project.color }} />}
          <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--foreground)' }}>
            {project ? project.name : 'All Tasks'}
          </span>
          <span className="px-1.5 py-0.5 rounded" style={{ background: 'var(--muted)', fontSize: '11px', color: 'var(--muted-foreground)', fontWeight: 500 }}>
            {filteredTasks.length}
          </span>
        </div>

        <button
          onClick={() => setShowFilters(!showFilters)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md transition-colors"
          style={{ fontSize: '12px', fontWeight: 500, border: '1px solid var(--border)', background: showFilters ? 'var(--accent)' : 'var(--card)', color: showFilters ? 'var(--primary)' : 'var(--muted-foreground)' }}
        >
          <Filter size={12} /> Filter
        </button>

        <button
          onClick={() => setGroupByStatus(!groupByStatus)}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md transition-colors"
          style={{ fontSize: '12px', fontWeight: 500, border: '1px solid var(--border)', background: groupByStatus ? 'var(--accent)' : 'var(--card)', color: groupByStatus ? 'var(--primary)' : 'var(--muted-foreground)' }}
        >
          Group by status
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="flex items-center gap-3 px-4 py-2.5" style={{ background: 'var(--card)', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--muted-foreground)' }}>Filter:</span>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value as TaskStatus | 'all')}
            className="px-2 py-1 rounded outline-none"
            style={{ fontSize: '12px', border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--foreground)' }}
          >
            <option value="all">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
          </select>
          <select
            value={filterPriority}
            onChange={e => setFilterPriority(e.target.value as Priority | 'all')}
            className="px-2 py-1 rounded outline-none"
            style={{ fontSize: '12px', border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--foreground)' }}
          >
            <option value="all">All Priorities</option>
            {(['low', 'medium', 'high', 'critical'] as Priority[]).map(p => <option key={p} value={p}>{PRIORITY_CONFIG[p].label}</option>)}
          </select>
        </div>
      )}

      {/* Column headers */}
      <div className="flex items-center gap-3 px-4 py-2 sticky top-12" style={{ background: 'var(--card)', borderBottom: '1px solid var(--border)' }}>
        <div style={{ width: 17 }} />
        <div className="flex-1">
          <button onClick={() => toggleSort('title')} className="flex items-center gap-1" style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.05em', background: 'none', border: 'none' }}>
            TASK <ArrowUpDown size={10} />
          </button>
        </div>
        <div className="hidden sm:block" style={{ width: 70 }}>
          <button onClick={() => toggleSort('priority')} className="flex items-center gap-1" style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.05em', background: 'none', border: 'none' }}>
            PRIORITY <ArrowUpDown size={10} />
          </button>
        </div>
        <div className="hidden md:block" style={{ width: 90 }}>
          <button onClick={() => toggleSort('status')} className="flex items-center gap-1" style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.05em', background: 'none', border: 'none' }}>
            STATUS <ArrowUpDown size={10} />
          </button>
        </div>
        <div className="hidden lg:block" style={{ width: 90 }}>
          <button onClick={() => toggleSort('dueDate')} className="flex items-center gap-1" style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.05em', background: 'none', border: 'none' }}>
            DUE DATE <ArrowUpDown size={10} />
          </button>
        </div>
        <div className="hidden lg:block" style={{ width: 28 }}>
          <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>ASIGNEE</span>
        </div>
        <div style={{ width: 28 }} />
      </div>

      {/* Task groups */}
      <div>
        {grouped.map(group => {
          const key = group.status ?? 'all'
          const collapsed = collapsedGroups.has(key)
          const conf = group.status ? STATUS_CONFIG[group.status] : null

          return (
            <div key={key}>
              {group.status && (
                <button
                  onClick={() => toggleGroup(key)}
                  className="w-full flex items-center gap-2 px-4 py-2 transition-colors"
                  style={{ background: 'var(--muted)', borderBottom: '1px solid var(--border)', borderTop: '1px solid var(--border)' }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'var(--secondary)' }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'var(--muted)' }}
                >
                  {collapsed ? <ChevronRight size={13} style={{ color: 'var(--muted-foreground)' }} /> : <ChevronDown size={13} style={{ color: 'var(--muted-foreground)' }} />}
                  <span className="w-2 h-2 rounded-full" style={{ background: conf?.color }} />
                  <span style={{ fontSize: '12px', fontWeight: 600, color: conf?.color }}>{conf?.label}</span>
                  <span className="px-1.5 py-0.5 rounded" style={{ fontSize: '10px', background: conf?.bg, color: conf?.color, fontWeight: 600 }}>
                    {group.tasks.length}
                  </span>
                </button>
              )}
              {!collapsed && group.tasks.map(task => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onSelect={setSelectedTask}
                  onDelete={deleteTask}
                />
              ))}
              {!collapsed && group.tasks.length === 0 && group.status && (
                <div className="px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
                  <span style={{ fontSize: '12px', color: 'var(--muted-foreground)' }}>No tasks</span>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {filteredTasks.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20" style={{ color: 'var(--muted-foreground)' }}>
          <CheckCircle2 size={40} style={{ opacity: 0.2, marginBottom: 12 }} />
          <p style={{ fontSize: '14px', fontWeight: 500 }}>No tasks found</p>
          <p style={{ fontSize: '12px', marginTop: 4 }}>Try adjusting your filters or create a new task</p>
          <button onClick={onCreateTask} className="mt-4 px-4 py-2 rounded-md" style={{ background: 'var(--primary)', color: '#fff', fontSize: '13px', fontWeight: 600, border: 'none' }}>
            Create Task
          </button>
        </div>
      )}
    </div>
  )
}