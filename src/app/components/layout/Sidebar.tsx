import { useState } from 'react'
import {
  LayoutDashboard, CheckSquare, Users, FolderOpen, Plus, ChevronDown, ChevronRight,
  Monitor, Server, Smartphone, GitBranch, Zap, LogOut, X, Folders, ListTodo,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { Project } from '../../types'

const PROJECT_ICONS: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  Monitor, Server, Smartphone, GitBranch, FolderOpen,
}

function UserAvatar({ name, color, initials, size = 28 }: { name: string; color: string; initials: string; size?: number }) {
  return (
    <div
      title={name}
      className="rounded-full flex items-center justify-center flex-shrink-0"
      style={{ width: size, height: size, background: color, color: '#fff', fontSize: size * 0.36, fontWeight: 700 }}
    >
      {initials}
    </div>
  )
}

function CreateProjectModal({ onClose, onSubmit }: { onClose: () => void; onSubmit: (data: { name: string; color: string; description: string }) => void }) {
  const [name, setName] = useState('')
  const [color, setColor] = useState('#4f46e5')
  const [description, setDescription] = useState('')

  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899']

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="w-full max-w-sm rounded-xl p-6" style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: '0 20px 60px rgba(0,0,0,0.15)' }}>
        <div className="flex items-center justify-between mb-5">
          <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '16px' }}>New Project</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-muted" style={{ color: 'var(--muted-foreground)' }}><X size={16} /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--muted-foreground)', display: 'block', marginBottom: '6px' }}>Project Name</label>
            <input
              autoFocus value={name} onChange={e => setName(e.target.value)}
              placeholder="e.g. Q3 Roadmap"
              className="w-full px-3 py-2 rounded-md outline-none"
              style={{ border: '1px solid var(--border)', background: 'var(--input-background)', fontSize: '14px', color: 'var(--foreground)' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--muted-foreground)', display: 'block', marginBottom: '6px' }}>Description</label>
            <input
              value={description} onChange={e => setDescription(e.target.value)}
              placeholder="Short description (optional)"
              className="w-full px-3 py-2 rounded-md outline-none"
              style={{ border: '1px solid var(--border)', background: 'var(--input-background)', fontSize: '14px', color: 'var(--foreground)' }}
            />
          </div>
          <div>
            <label style={{ fontSize: '12px', fontWeight: 500, color: 'var(--muted-foreground)', display: 'block', marginBottom: '8px' }}>Color</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(c => (
                <button
                  key={c} onClick={() => setColor(c)}
                  className="w-6 h-6 rounded-full transition-transform"
                  style={{
                    background: c,
                    transform: color === c ? 'scale(1.25)' : 'scale(1)',
                    boxShadow: color === c ? `0 0 0 2px white, 0 0 0 4px ${c}` : 'none',
                  }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-2 pt-2">
            <button onClick={onClose} className="flex-1 py-2 rounded-md" style={{ border: '1px solid var(--border)', fontSize: '13px', fontWeight: 500, color: 'var(--muted-foreground)', background: 'transparent' }}>
              Cancel
            </button>
            <button
              onClick={() => { if (name.trim()) { onSubmit({ name: name.trim(), color, description }); onClose() } }}
              disabled={!name.trim()}
              className="flex-1 py-2 rounded-md"
              style={{ background: name.trim() ? 'var(--primary)' : 'var(--muted)', color: name.trim() ? 'white' : 'var(--muted-foreground)', fontSize: '13px', fontWeight: 600, border: 'none' }}
            >
              Create Project
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Sidebar() {
  const { state, setPage, setSelectedProject, logout, createProject, toggleSidebar } = useApp()
  const { currentUser, projects, tasks, selectedProjectId, currentPage, sidebarCollapsed, onlineUsers = [] } = state
  const [projectsExpanded, setProjectsExpanded] = useState(true)
  const [showCreateProject, setShowCreateProject] = useState(false)

  const getProjectTaskCount = (projectId: string) => tasks.filter(t => t.projectId === projectId).length
  const getProjectDoneCount = (projectId: string) => tasks.filter(t => t.projectId === projectId && t.status === 'done').length

  const navItems = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'my-tasks' as const, label: 'My Tasks', icon: ListTodo },
    { id: 'tasks' as const, label: 'All Tasks', icon: CheckSquare },
  ]

  if (sidebarCollapsed) {
    return (
      <div className="flex flex-col items-center py-4 gap-1" style={{ width: 56, background: 'var(--sidebar)', borderRight: '1px solid rgba(255,255,255,0.06)', height: '100%' }}>
        <div className="w-8 h-8 rounded flex items-center justify-center mb-3" style={{ background: 'var(--primary)' }}>
          <Zap size={14} className="text-white" />
        </div>
        {navItems.map(({ id, icon: Icon }) => (
          <button key={id} onClick={() => setPage(id)} title={id}
            className="w-10 h-10 rounded-lg flex items-center justify-center transition-colors"
            style={{ color: currentPage === id && !selectedProjectId ? '#fff' : 'rgba(255,255,255,0.4)', background: currentPage === id && !selectedProjectId ? 'rgba(255,255,255,0.1)' : 'transparent' }}>
            <Icon size={18} />
          </button>
        ))}
        <div style={{ height: '1px', background: 'rgba(255,255,255,0.08)', width: '80%', margin: '8px 0' }} />
        {projects.map(p => {
          const Icon = PROJECT_ICONS[p.icon] || FolderOpen
          return (
            <button key={p.id} onClick={() => setSelectedProject(p.id)} title={p.name}
              className="w-10 h-10 rounded-lg flex items-center justify-center transition-colors"
              style={{ background: selectedProjectId === p.id ? 'rgba(255,255,255,0.1)' : 'transparent' }}>
              <div className="w-4 h-4 rounded" style={{ background: p.color }} />
            </button>
          )
        })}
      </div>
    )
  }

  return (
    <>
      <div className="flex flex-col h-full" style={{ width: 240, background: 'var(--sidebar)', borderRight: '1px solid rgba(255,255,255,0.06)' }}>
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded flex items-center justify-center flex-shrink-0" style={{ background: 'var(--primary)' }}>
              <Zap size={13} className="text-white" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '15px', color: '#fff', letterSpacing: '-0.01em' }}>TaskFlow</span>
          </div>
          <button onClick={toggleSidebar} className="p-1 rounded hover:bg-white/10" style={{ color: 'rgba(255,255,255,0.3)' }}>
            <X size={14} />
          </button>
        </div>

        {/* Nav */}
        <nav className="px-2 py-3 flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = currentPage === id && !selectedProjectId
            return (
              <button
                key={id}
                onClick={() => { setPage(id); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md mb-0.5 text-left transition-colors"
                style={{
                  color: active ? '#fff' : 'rgba(255,255,255,0.55)',
                  background: active ? 'rgba(255,255,255,0.1)' : 'transparent',
                  fontSize: '13px',
                  fontWeight: active ? 600 : 400,
                }}
                onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.06)' }}
                onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
              >
                <Icon size={15} />
                {label}
              </button>
            )
          })}

          {/* Projects */}
          <div className="mt-4 mb-1">
            <button
              onClick={() => setProjectsExpanded(!projectsExpanded)}
              className="w-full flex items-center justify-between px-3 py-1.5 rounded-md"
              style={{ color: 'rgba(255,255,255,0.35)', fontSize: '11px', fontWeight: 600, letterSpacing: '0.07em', textTransform: 'uppercase' }}
            >
              <span className="flex items-center gap-1.5">
                <Folders size={11} />
                Projects
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={e => { e.stopPropagation(); setShowCreateProject(true) }}
                  className="p-0.5 rounded hover:bg-white/10 transition-colors"
                  style={{ color: 'rgba(255,255,255,0.4)' }}
                >
                  <Plus size={13} />
                </button>
                {projectsExpanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              </div>
            </button>

            {projectsExpanded && (
              <div className="mt-1 space-y-0.5">
                {projects.map((project: Project) => {
                  const active = selectedProjectId === project.id
                  const total = getProjectTaskCount(project.id)
                  const done = getProjectDoneCount(project.id)
                  const progress = total > 0 ? Math.round((done / total) * 100) : 0
                  return (
                    <button
                      key={project.id}
                      onClick={() => setSelectedProject(project.id)}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-md text-left transition-colors"
                      style={{
                        color: active ? '#fff' : 'rgba(255,255,255,0.6)',
                        background: active ? 'rgba(255,255,255,0.1)' : 'transparent',
                        fontSize: '13px',
                        fontWeight: active ? 500 : 400,
                      }}
                      onMouseEnter={e => { if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.06)' }}
                      onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent' }}
                    >
                      <div className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: project.color }} />
                      <span className="flex-1 truncate">{project.name}</span>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <div className="w-10 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
                          <div className="h-full rounded-full" style={{ width: `${progress}%`, background: project.color }} />
                        </div>
                        <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', minWidth: 16, textAlign: 'right' }}>{total}</span>
                      </div>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </nav>

        {/* Online users */}
        <div className="px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-1.5 mb-2">
            <div className="w-1.5 h-1.5 rounded-full bg-green-400" />
            <span style={{ fontSize: '11px', color: 'rgba(255,255,255,0.3)', fontWeight: 500 }}>
              {onlineUsers.length + 1} online
            </span>
          </div>
          <div className="flex items-center gap-1">
            {currentUser && (
              <div title={currentUser.name} className="w-6 h-6 rounded-full flex items-center justify-center"
                style={{ background: currentUser.color, fontSize: '9px', color: '#fff', fontWeight: 700, outline: '2px solid var(--sidebar)' }}>
                {currentUser.initials}
              </div>
            )}
            {onlineUsers.slice(0, 4).map(uid => {
              const u = state.users.find(u => u.id === uid)
              if (!u) return null
              return (
                <div key={uid} title={u.name} className="w-6 h-6 rounded-full flex items-center justify-center"
                  style={{ background: u.color, fontSize: '9px', color: '#fff', fontWeight: 700, outline: '2px solid var(--sidebar)', marginLeft: '-4px' }}>
                  {u.initials}
                </div>
              )
            })}
          </div>
        </div>

        {/* User + logout */}
        <div className="px-3 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          {currentUser && (
            <div className="flex items-center gap-2.5">
              <UserAvatar name={currentUser.name} color={currentUser.color} initials={currentUser.initials} />
              <div className="flex-1 min-w-0">
                <div style={{ fontSize: '13px', fontWeight: 500, color: '#fff', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentUser.name}</div>
                <div style={{ fontSize: '11px', color: 'rgba(255,255,255,0.35)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{currentUser.role}</div>
              </div>
              <button onClick={logout} title="Sign out" className="p-1.5 rounded hover:bg-white/10 transition-colors" style={{ color: 'rgba(255,255,255,0.35)' }}>
                <LogOut size={14} />
              </button>
            </div>
          )}
        </div>
      </div>

      {showCreateProject && (
        <CreateProjectModal
          onClose={() => setShowCreateProject(false)}
          onSubmit={data => {
            createProject({
              ...data,
              icon: 'FolderOpen',
              memberIds: currentUser ? [currentUser.id] : [],
              ownerId: currentUser?.id ?? '',
            })
          }}
        />
      )}
    </>
  )
}
