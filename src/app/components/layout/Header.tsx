import { useState } from 'react'
import { Search, Bell, LayoutList, Kanban, Calendar, PanelLeftOpen, ChevronRight, Plus, Clock } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { ViewMode } from '../../types'
import { formatDistanceToNow } from 'date-fns'

function NotificationPanel({ onClose }: { onClose: () => void }) {
  const { state, markNotificationsRead } = useApp()
  const { notifications, users } = state

  const getIcon = (type: string) => {
    switch (type) {
      case 'task_created': return '+'
      case 'task_deleted': return '×'
      case 'comment_added': return '💬'
      default: return '↻'
    }
  }

  return (
    <div
      className="absolute right-0 top-full mt-2 rounded-xl overflow-hidden z-50"
      style={{ width: 360, background: 'var(--card)', border: '1px solid var(--border)', boxShadow: '0 20px 60px rgba(0,0,0,0.12)' }}
    >
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
        <span style={{ fontSize: '13px', fontWeight: 600, fontFamily: 'var(--font-display)' }}>Notifications</span>
        <button onClick={() => { markNotificationsRead(); onClose() }} style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: 500 }}>
          Mark all read
        </button>
      </div>
      <div className="overflow-y-auto" style={{ maxHeight: 380, scrollbarWidth: 'none' }}>
        {notifications.length === 0 ? (
          <div className="py-10 text-center" style={{ color: 'var(--muted-foreground)', fontSize: '13px' }}>No notifications</div>
        ) : (
          notifications.map(n => (
            <div
              key={n.id}
              className="flex items-start gap-3 px-4 py-3 transition-colors"
              style={{ background: n.read ? 'transparent' : 'rgba(79,70,229,0.04)', borderBottom: '1px solid var(--border)' }}
            >
              <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ background: n.userColor, fontSize: '10px', color: '#fff', fontWeight: 700 }}>
                {n.userName.split(' ').map(w => w[0]).join('').slice(0, 2)}
              </div>
              <div className="flex-1 min-w-0">
                <p style={{ fontSize: '13px', color: 'var(--foreground)', lineHeight: 1.4 }}>
                  <span style={{ fontWeight: 600 }}>{n.userName}</span>{' '}
                  <span style={{ color: 'var(--muted-foreground)' }}>{n.message}</span>
                </p>
                <div className="flex items-center gap-1 mt-1" style={{ color: 'var(--muted-foreground)', fontSize: '11px' }}>
                  <Clock size={10} />
                  {formatDistanceToNow(new Date(n.timestamp), { addSuffix: true })}
                </div>
              </div>
              {!n.read && <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export function Header({ onCreateTask }: { onCreateTask: () => void }) {
  const { state, setViewMode, toggleSidebar } = useApp()
  const { currentPage, selectedProjectId, viewMode, projects, notifications, sidebarCollapsed } = state
  const [searchQuery, setSearchQuery] = useState('')
  const [showNotifs, setShowNotifs] = useState(false)

  const unreadCount = notifications.filter(n => !n.read).length
  const project = selectedProjectId ? projects.find(p => p.id === selectedProjectId) : null

  const viewModes: { id: ViewMode; icon: React.ComponentType<{ size?: number }>; label: string }[] = [
    { id: 'list', icon: LayoutList, label: 'List' },
    { id: 'board', icon: Kanban, label: 'Board' },
    { id: 'calendar', icon: Calendar, label: 'Calendar' },
  ]

  const getBreadcrumb = () => {
    if (currentPage === 'dashboard') return [{ label: 'Dashboard' }]
    if (currentPage === 'my-tasks') return [{ label: 'My Tasks' }]
    if (project) return [{ label: 'Projects' }, { label: project.name, color: project.color }]
    return [{ label: 'All Tasks' }]
  }

  const showViewToggle = currentPage === 'tasks' || selectedProjectId

  return (
    <header className="flex items-center gap-3 px-4 py-3 flex-shrink-0" style={{ background: 'var(--card)', borderBottom: '1px solid var(--border)', height: 56 }}>
      {/* Sidebar toggle */}
      {sidebarCollapsed && (
        <button onClick={toggleSidebar} className="p-1.5 rounded-md hover:bg-accent transition-colors" style={{ color: 'var(--muted-foreground)' }}>
          <PanelLeftOpen size={16} />
        </button>
      )}

      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 flex-1 min-w-0">
        {getBreadcrumb().map((crumb, i, arr) => (
          <span key={i} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight size={13} style={{ color: 'var(--muted-foreground)' }} />}
            <span style={{
              fontSize: '14px',
              fontWeight: i === arr.length - 1 ? 600 : 400,
              color: i === arr.length - 1 ? 'var(--foreground)' : 'var(--muted-foreground)',
              fontFamily: i === arr.length - 1 ? 'var(--font-display)' : 'inherit',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}>
              {crumb.color && <span className="w-2.5 h-2.5 rounded-sm inline-block" style={{ background: crumb.color }} />}
              {crumb.label}
            </span>
          </span>
        ))}
      </div>

      {/* Search */}
      <div className="relative hidden md:flex items-center" style={{ width: 220 }}>
        <Search size={13} className="absolute left-3" style={{ color: 'var(--muted-foreground)' }} />
        <input
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search tasks…"
          className="w-full pl-8 pr-3 py-1.5 rounded-md outline-none transition-all"
          style={{
            background: 'var(--muted)',
            border: '1px solid transparent',
            fontSize: '13px',
            color: 'var(--foreground)',
          }}
          onFocus={e => { e.target.style.borderColor = 'var(--primary)'; e.target.style.background = 'var(--card)' }}
          onBlur={e => { e.target.style.borderColor = 'transparent'; e.target.style.background = 'var(--muted)' }}
        />
      </div>

      {/* View mode toggle */}
      {showViewToggle && (
        <div className="flex rounded-md overflow-hidden" style={{ border: '1px solid var(--border)' }}>
          {viewModes.map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              onClick={() => setViewMode(id)}
              title={label}
              className="px-2.5 py-1.5 transition-colors"
              style={{
                background: viewMode === id ? 'var(--foreground)' : 'var(--card)',
                color: viewMode === id ? 'var(--primary-foreground)' : 'var(--muted-foreground)',
                border: 'none',
                borderRight: id !== 'calendar' ? '1px solid var(--border)' : 'none',
              }}
            >
              <Icon size={14} />
            </button>
          ))}
        </div>
      )}

      {/* Create task */}
      <button
        onClick={onCreateTask}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-all"
        style={{ background: 'var(--primary)', color: 'white', fontSize: '13px', fontWeight: 600, border: 'none' }}
        onMouseEnter={e => { e.currentTarget.style.opacity = '0.9' }}
        onMouseLeave={e => { e.currentTarget.style.opacity = '1' }}
      >
        <Plus size={14} />
        <span className="hidden sm:inline">New Task</span>
      </button>

      {/* Notifications */}
      <div className="relative">
        <button
          onClick={() => setShowNotifs(!showNotifs)}
          className="relative p-1.5 rounded-md hover:bg-accent transition-colors"
          style={{ color: 'var(--muted-foreground)' }}
        >
          <Bell size={16} />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full flex items-center justify-center"
              style={{ background: 'var(--primary)', color: '#fff', fontSize: '9px', fontWeight: 700 }}>
              {unreadCount > 9 ? '9+' : unreadCount}
            </span>
          )}
        </button>
        {showNotifs && <NotificationPanel onClose={() => setShowNotifs(false)} />}
      </div>
    </header>
  )
}
