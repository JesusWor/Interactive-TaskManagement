import { useState } from 'react'
import { Plus, MoreHorizontal, Flag, Calendar, User, GripVertical } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { Task, TaskStatus } from '../../types'
import { format } from 'date-fns'
import { STATUSES, STATUS_CONFIG, PRIORITY_CONFIG } from '../constant/taskConfig'

const COLUMNS = STATUSES.map(id => ({
  id,
  label: STATUS_CONFIG[id].label,
  color: STATUS_CONFIG[id].color,
  bg: STATUS_CONFIG[id].bg,
}))

function TaskCard({
  task, onSelect, onDelete, onDragStart,
}: {
  task: Task
  onSelect: (id: string) => void
  onDelete: (id: string) => void
  onDragStart: (id: string) => void
}) {
  const { state } = useApp()
  const { users } = state
  const [showMenu, setShowMenu] = useState(false)
  const assignee = task.assigneeId ? users.find(u => u.id === task.assigneeId) : null
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'
  const subtaskDone = task.subtasks.filter(s => s.completed).length
  const subtaskTotal = task.subtasks.length
  const progress = subtaskTotal > 0 ? Math.round((subtaskDone / subtaskTotal) * 100) : null

  return (
    <div
      draggable
      onDragStart={() => onDragStart(task.id)}
      onClick={() => onSelect(task.id)}
      className="rounded-lg p-3 cursor-pointer transition-all group"
      style={{
        background: 'var(--card)',
        border: '1px solid var(--border)',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
      }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(79,70,229,0.3)'; e.currentTarget.style.boxShadow = '0 4px 12px rgba(79,70,229,0.08)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.05)' }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <p style={{ fontSize: '13px', fontWeight: 500, color: 'var(--foreground)', lineHeight: 1.4, flex: 1 }}>
          {task.title}
        </p>
        <div className="flex items-center gap-1 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" onClick={e => e.stopPropagation()}>
          <div className="relative">
            <button className="p-0.5 rounded hover:bg-accent" style={{ color: 'var(--muted-foreground)' }} onClick={() => setShowMenu(!showMenu)}>
              <MoreHorizontal size={13} />
            </button>
            {showMenu && (
              <div
                className="absolute right-0 top-full mt-1 rounded-lg z-20 overflow-hidden"
                style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', minWidth: 130 }}
              >
                <button onClick={() => { onDelete(task.id); setShowMenu(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left hover:bg-red-50"
                  style={{ fontSize: '12px', color: '#ef4444' }}>
                  Delete task
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2">
          {task.tags.slice(0, 3).map(tag => (
            <span key={tag} className="px-1.5 py-0.5 rounded" style={{
              fontSize: '10px', background: 'var(--muted)', color: 'var(--muted-foreground)', fontWeight: 500,
            }}>
              {tag}
            </span>
          ))}
        </div>
      )}

      {/* Progress bar */}
      {progress !== null && (
        <div className="mb-2">
          <div className="w-full h-1 rounded-full overflow-hidden" style={{ background: 'var(--muted)' }}>
            <div className="h-full rounded-full" style={{
              width: `${progress}%`,
              background: progress === 100 ? '#10b981' : '#4f46e5',
            }} />
          </div>
          <div className="flex justify-between mt-0.5">
            <span style={{ fontSize: '10px', color: 'var(--muted-foreground)' }}>{subtaskDone}/{subtaskTotal} subtasks</span>
            <span style={{ fontSize: '10px', fontWeight: 600, color: progress === 100 ? '#10b981' : 'var(--muted-foreground)' }}>{progress}%</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mt-2">
        <div className="flex items-center gap-2">
          <Flag size={11} style={{ color: PRIORITY_CONFIG[task.priority].color }} />
          {task.dueDate && (
            <div className="flex items-center gap-1">
              <Calendar size={10} style={{ color: isOverdue ? '#ef4444' : 'var(--muted-foreground)' }} />
              <span style={{ fontSize: '10px', color: isOverdue ? '#ef4444' : 'var(--muted-foreground)', fontWeight: isOverdue ? 600 : 400 }}>
                {format(new Date(task.dueDate), 'MMM d')}
              </span>
            </div>
          )}
        </div>
        {assignee ? (
          <div title={assignee.name} className="w-5 h-5 rounded-full flex items-center justify-center"
            style={{ background: assignee.color, fontSize: '8px', color: '#fff', fontWeight: 700 }}>
            {assignee.initials}
          </div>
        ) : (
          <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: 'var(--muted)' }}>
            <User size={9} style={{ color: 'var(--muted-foreground)' }} />
          </div>
        )}
      </div>
    </div>
  )
}

export function TaskBoardView({ onCreateTask }: { onCreateTask: () => void }) {
  const { state, setSelectedTask, deleteTask, updateTask } = useApp()
  const { selectedProjectId, tasks } = state
  const [dragId, setDragId] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState<TaskStatus | null>(null)

  const filteredTasks = selectedProjectId ? tasks.filter(t => t.projectId === selectedProjectId) : tasks

  const getColumnTasks = (status: TaskStatus) =>
    filteredTasks.filter(t => t.status === status).sort((a, b) => a.order - b.order)

  const handleDrop = (status: TaskStatus) => {
    if (dragId) {
      updateTask(dragId, { status })
      setDragId(null)
      setDragOver(null)
    }
  }

  return (
    <div className="flex-1 overflow-x-auto overflow-y-hidden p-4" style={{ scrollbarWidth: 'thin' }}>
      <div className="flex gap-3 h-full" style={{ minWidth: `${COLUMNS.length * 280}px` }}>
        {COLUMNS.map(col => {
          const colTasks = getColumnTasks(col.id)
          const isOver = dragOver === col.id

          return (
            <div
              key={col.id}
              className="flex flex-col rounded-xl overflow-hidden"
              style={{
                width: 280,
                flexShrink: 0,
                background: isOver ? col.bg : 'var(--muted)',
                border: `1px solid ${isOver ? col.color : 'var(--border)'}`,
                transition: 'all 0.15s',
              }}
              onDragOver={e => { e.preventDefault(); setDragOver(col.id) }}
              onDragLeave={() => setDragOver(null)}
              onDrop={() => handleDrop(col.id)}
            >
              {/* Column header */}
              <div className="flex items-center justify-between px-3 py-2.5" style={{ borderBottom: '1px solid var(--border)' }}>
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: col.color }} />
                  <span style={{ fontSize: '12px', fontWeight: 700, color: col.color, letterSpacing: '0.03em', textTransform: 'uppercase' }}>
                    {col.label}
                  </span>
                  <span className="px-1.5 py-0.5 rounded" style={{
                    fontSize: '10px', fontWeight: 700, background: col.bg, color: col.color,
                  }}>
                    {colTasks.length}
                  </span>
                </div>
                <button
                  onClick={onCreateTask}
                  className="p-1 rounded hover:bg-accent transition-colors"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  <Plus size={13} />
                </button>
              </div>

              {/* Cards */}
              <div className="flex-1 overflow-y-auto p-2 space-y-2" style={{ scrollbarWidth: 'none' }}>
                {colTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onSelect={setSelectedTask}
                    onDelete={deleteTask}
                    onDragStart={setDragId}
                  />
                ))}

                {colTasks.length === 0 && (
                  <div
                    className="flex flex-col items-center justify-center py-8 rounded-lg"
                    style={{
                      border: `2px dashed ${isOver ? col.color : 'var(--border)'}`,
                      color: 'var(--muted-foreground)',
                      transition: 'all 0.15s',
                    }}
                  >
                    <p style={{ fontSize: '12px' }}>Drop tasks here</p>
                  </div>
                )}
              </div>

              {/* Add task */}
              <div className="p-2" style={{ borderTop: '1px solid var(--border)' }}>
                <button
                  onClick={onCreateTask}
                  className="w-full flex items-center gap-1.5 px-2 py-1.5 rounded-md transition-colors hover:bg-accent"
                  style={{ color: 'var(--muted-foreground)', fontSize: '12px' }}
                >
                  <Plus size={12} /> Add task
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}