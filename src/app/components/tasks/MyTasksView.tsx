import { useMemo } from 'react'
import { CheckCircle2, Circle, Calendar, Flag, ArrowRight } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { format, isToday, isTomorrow, isPast } from 'date-fns'
import { STATUS_CONFIG, PRIORITY_CONFIG } from '../constant/taskConfig'

export function MyTasksView({ onCreateTask }: { onCreateTask: () => void }) {
  const { state, setSelectedTask, updateTask } = useApp()
  const { tasks, currentUser, projects } = state

  const myTasks = useMemo(() =>
    currentUser ? tasks.filter(t => t.assigneeId === currentUser.id) : [],
    [tasks, currentUser]
  )

  const groups = useMemo(() => {
    const overdue = myTasks.filter(t => t.dueDate && isPast(new Date(t.dueDate)) && t.status !== 'done')
    const today = myTasks.filter(t => t.dueDate && isToday(new Date(t.dueDate)))
    const tomorrow = myTasks.filter(t => t.dueDate && isTomorrow(new Date(t.dueDate)))
    const upcoming = myTasks.filter(t => !t.dueDate || (!isPast(new Date(t.dueDate)) && !isToday(new Date(t.dueDate)) && !isTomorrow(new Date(t.dueDate))))
    const done = myTasks.filter(t => t.status === 'done')
    return [
      { label: 'Overdue', tasks: overdue, color: '#ef4444', urgent: true },
      { label: 'Today', tasks: today, color: '#f59e0b', urgent: false },
      { label: 'Tomorrow', tasks: tomorrow, color: '#3b82f6', urgent: false },
      { label: 'Upcoming', tasks: upcoming, color: 'var(--muted-foreground)', urgent: false },
      { label: 'Completed', tasks: done, color: '#10b981', urgent: false },
    ].filter(g => g.tasks.length > 0)
  }, [myTasks])

  const completedCount = myTasks.filter(t => t.status === 'done').length
  const totalCount = myTasks.length
  const progress = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  return (
    <div className="flex-1 overflow-y-auto p-6" style={{ scrollbarWidth: 'none' }}>
      {/* Header with progress */}
      <div className="rounded-xl p-5 mb-6" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '18px', color: 'var(--foreground)' }}>My Tasks</h2>
            <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', marginTop: 2 }}>
              {completedCount} of {totalCount} tasks completed
            </p>
          </div>
          <div style={{ fontSize: '32px', fontWeight: 800, fontFamily: 'var(--font-display)', color: progress === 100 ? '#10b981' : 'var(--primary)' }}>
            {progress}%
          </div>
        </div>
        <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'var(--muted)' }}>
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${progress}%`, background: progress === 100 ? '#10b981' : 'var(--primary)' }}
          />
        </div>
      </div>

      {myTasks.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20" style={{ color: 'var(--muted-foreground)' }}>
          <CheckCircle2 size={48} style={{ opacity: 0.15, marginBottom: 16 }} />
          <p style={{ fontSize: '16px', fontWeight: 600 }}>No tasks assigned to you</p>
          <p style={{ fontSize: '13px', marginTop: 6 }}>Tasks assigned to you will appear here</p>
          <button onClick={onCreateTask} className="mt-5 px-4 py-2 rounded-lg" style={{ background: 'var(--primary)', color: '#fff', fontSize: '13px', fontWeight: 600, border: 'none' }}>
            Create a task
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {groups.map(group => (
            <div key={group.label}>
              <div className="flex items-center gap-2 mb-3">
                <span style={{ fontSize: '12px', fontWeight: 700, color: group.color, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{group.label}</span>
                <span className="px-1.5 py-0.5 rounded" style={{ fontSize: '10px', fontWeight: 700, background: group.color + '20', color: group.color }}>{group.tasks.length}</span>
              </div>
              <div className="rounded-xl overflow-hidden" style={{ border: '1px solid var(--border)' }}>
                {group.tasks.map((task, i) => {
                  const project = projects.find(p => p.id === task.projectId)
                  const statusConf = STATUS_CONFIG[task.status]
                  const priorityConf = PRIORITY_CONFIG[task.priority]
                  return (
                    <div
                      key={task.id}
                      className="flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors"
                      style={{ borderBottom: i < group.tasks.length - 1 ? '1px solid var(--border)' : 'none' }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(79,70,229,0.02)' }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'transparent' }}
                      onClick={() => setSelectedTask(task.id)}
                    >
                      <button
                        onClick={e => { e.stopPropagation(); updateTask(task.id, { status: task.status === 'done' ? 'todo' : 'done' }) }}
                        className="flex-shrink-0"
                      >
                        {task.status === 'done'
                          ? <CheckCircle2 size={16} style={{ color: '#10b981' }} />
                          : <Circle size={16} style={{ color: statusConf.color }} />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <span style={{
                          fontSize: '13px',
                          fontWeight: 500,
                          color: task.status === 'done' ? 'var(--muted-foreground)' : 'var(--foreground)',
                          textDecoration: task.status === 'done' ? 'line-through' : 'none',
                        }}>
                          {task.title}
                        </span>
                        {project && (
                          <div className="flex items-center gap-1 mt-0.5">
                            <span className="w-1.5 h-1.5 rounded-sm inline-block" style={{ background: project.color }} />
                            <span style={{ fontSize: '11px', color: 'var(--muted-foreground)' }}>{project.name}</span>
                          </div>
                        )}
                      </div>
                      <Flag size={11} style={{ color: priorityConf.color, flexShrink: 0 }} />
                      {task.dueDate && (
                        <div className="flex items-center gap-1" style={{ flexShrink: 0 }}>
                          <Calendar size={11} style={{ color: 'var(--muted-foreground)' }} />
                          <span style={{ fontSize: '11px', color: 'var(--muted-foreground)' }}>
                            {format(new Date(task.dueDate), 'MMM d')}
                          </span>
                        </div>
                      )}
                      <ArrowRight size={13} style={{ color: 'var(--muted-foreground)', flexShrink: 0 }} />
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}