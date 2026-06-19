import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import { startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday, isSameDay, format, addMonths, subMonths } from 'date-fns'
import type { Task } from '../../types'
import { PRIORITY_CONFIG } from '../constant/taskConfig'

export function CalendarView() {
  const { state, setSelectedTask } = useApp()
  const { tasks, selectedProjectId } = state
  const [currentDate, setCurrentDate] = useState(new Date())

  const filteredTasks = selectedProjectId ? tasks.filter(t => t.projectId === selectedProjectId) : tasks
  const tasksWithDate = filteredTasks.filter(t => t.dueDate)

  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(currentDate)

  const startDay = monthStart.getDay() // 0=Sun
  const endDay = 6 - monthEnd.getDay()
  const paddingStart = Array.from({ length: startDay }, (_, i) => {
    const d = new Date(monthStart)
    d.setDate(d.getDate() - (startDay - i))
    return d
  })
  const paddingEnd = Array.from({ length: endDay }, (_, i) => {
    const d = new Date(monthEnd)
    d.setDate(d.getDate() + i + 1)
    return d
  })
  const days = [...paddingStart, ...eachDayOfInterval({ start: monthStart, end: monthEnd }), ...paddingEnd]

  const getTasksForDay = (day: Date): Task[] =>
    tasksWithDate.filter(t => t.dueDate && isSameDay(new Date(t.dueDate), day))

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  return (
    <div className="flex-1 overflow-y-auto p-4" style={{ scrollbarWidth: 'none' }}>
      <div className="rounded-xl overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '16px', color: 'var(--foreground)' }}>
            {format(currentDate, 'MMMM yyyy')}
          </h2>
          <div className="flex items-center gap-1">
            <button onClick={() => setCurrentDate(subMonths(currentDate, 1))}
              className="p-1.5 rounded hover:bg-accent transition-colors" style={{ color: 'var(--muted-foreground)' }}>
              <ChevronLeft size={16} />
            </button>
            <button onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 rounded text-xs hover:bg-accent transition-colors" style={{ fontSize: '12px', fontWeight: 500, color: 'var(--primary)', border: '1px solid var(--border)' }}>
              Today
            </button>
            <button onClick={() => setCurrentDate(addMonths(currentDate, 1))}
              className="p-1.5 rounded hover:bg-accent transition-colors" style={{ color: 'var(--muted-foreground)' }}>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Day labels */}
        <div className="grid grid-cols-7" style={{ borderBottom: '1px solid var(--border)' }}>
          {dayLabels.map(d => (
            <div key={d} className="py-2.5 text-center" style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
              {d}
            </div>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-7" style={{ gridAutoRows: '100px' }}>
          {days.map((day, idx) => {
            const inMonth = isSameMonth(day, currentDate)
            const today = isToday(day)
            const dayTasks = getTasksForDay(day)

            return (
              <div
                key={idx}
                className="p-1.5 overflow-hidden"
                style={{
                  borderRight: (idx + 1) % 7 !== 0 ? '1px solid var(--border)' : 'none',
                  borderBottom: idx < days.length - 7 ? '1px solid var(--border)' : 'none',
                  background: !inMonth ? 'rgba(0,0,0,0.01)' : 'transparent',
                }}
              >
                <div className="flex justify-end mb-1">
                  <span
                    className="w-6 h-6 rounded-full flex items-center justify-center"
                    style={{
                      fontSize: '12px',
                      fontWeight: today ? 700 : 400,
                      color: today ? '#fff' : inMonth ? 'var(--foreground)' : 'var(--muted-foreground)',
                      background: today ? 'var(--primary)' : 'transparent',
                    }}
                  >
                    {format(day, 'd')}
                  </span>
                </div>
                <div className="space-y-0.5 overflow-hidden">
                  {dayTasks.slice(0, 3).map(task => (
                    <button
                      key={task.id}
                      onClick={() => setSelectedTask(task.id)}
                      className="w-full text-left px-1.5 py-0.5 rounded transition-opacity hover:opacity-80"
                      style={{
                        background: PRIORITY_CONFIG[task.priority].color + '20',
                        borderLeft: `2px solid ${PRIORITY_CONFIG[task.priority].color}`,
                        fontSize: '10px',
                        fontWeight: 500,
                        color: 'var(--foreground)',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        display: 'block',
                      }}
                    >
                      {task.title}
                    </button>
                  ))}
                  {dayTasks.length > 3 && (
                    <div style={{ fontSize: '10px', color: 'var(--primary)', fontWeight: 500, paddingLeft: 4 }}>
                      +{dayTasks.length - 3} more
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}