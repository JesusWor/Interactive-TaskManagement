import { useMemo } from 'react'
import { CheckCircle2, Clock, AlertCircle, TrendingUp, BarChart3, ArrowRight } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { useApp } from '../../context/AppContext'
import { formatDistanceToNow, startOfWeek, addDays, isSameDay, format } from 'date-fns'

export function Dashboard() {
  const { state, setSelectedProject } = useApp()
  const { tasks, projects, users, currentUser, notifications } = state

  const stats = useMemo(() => {
    const myTasks = currentUser ? tasks.filter(t => t.assigneeId === currentUser.id) : []
    const done = tasks.filter(t => t.status === 'done').length
    const inProgress = tasks.filter(t => t.status === 'in-progress').length
    const overdue = tasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date() && t.status !== 'done').length
    return { total: tasks.length, done, inProgress, overdue, myTasks: myTasks.length }
  }, [tasks, currentUser])

  const projectStats = useMemo(() =>
    projects.map(p => {
      const ptasks = tasks.filter(t => t.projectId === p.id)
      const done = ptasks.filter(t => t.status === 'done').length
      const progress = ptasks.length > 0 ? Math.round((done / ptasks.length) * 100) : 0
      return { ...p, taskCount: ptasks.length, done, progress }
    }),
    [projects, tasks]
  )

  const statusChartData = useMemo(() => [
    { name: 'Backlog', value: tasks.filter(t => t.status === 'backlog').length, color: '#9ca3af' },
    { name: 'To Do', value: tasks.filter(t => t.status === 'todo').length, color: '#6b7280' },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'in-progress').length, color: '#3b82f6' },
    { name: 'Review', value: tasks.filter(t => t.status === 'review').length, color: '#f59e0b' },
    { name: 'Done', value: tasks.filter(t => t.status === 'done').length, color: '#10b981' },
  ], [tasks])

  const weeklyData = useMemo(() => {
    // Nota: el schema no tiene una columna `completed_at` dedicada, así que
    // usamos `updatedAt` como proxy de "cuándo se completó" para tareas en done.
    // Si más adelante agregan esa columna, basta con cambiar el filtro de abajo.
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 }) // Lunes
    return Array.from({ length: 7 }, (_, i) => {
      const day = addDays(weekStart, i)
      const created = tasks.filter(t => isSameDay(new Date(t.createdAt), day)).length
      const completed = tasks.filter(t => t.status === 'done' && isSameDay(new Date(t.updatedAt), day)).length
      return { day: format(day, 'EEE'), created, completed }
    })
  }, [tasks])

  const recentActivity = notifications.slice(0, 6)
  console.log(projects)
  console.log(projectStats)
  return (
    <div className="p-6 overflow-y-auto flex-1" style={{ scrollbarWidth: 'none' }}>
      {/* Welcome */}
      <div className="mb-6">
        <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '22px', letterSpacing: '-0.02em', color: 'var(--foreground)' }}>
          Good morning, {currentUser?.name.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--muted-foreground)', fontSize: '13px', marginTop: '4px' }}>
          Here's what's happening across your workspace today.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Tasks', value: stats.total, icon: BarChart3, color: '#4f46e5', bg: '#eef2ff' },
          { label: 'In Progress', value: stats.inProgress, icon: TrendingUp, color: '#3b82f6', bg: '#eff6ff' },
          { label: 'Completed', value: stats.done, icon: CheckCircle2, color: '#10b981', bg: '#f0fdf4' },
          { label: 'Overdue', value: stats.overdue, icon: AlertCircle, color: '#ef4444', bg: '#fef2f2' },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="rounded-xl p-4" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-3">
              <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--muted-foreground)' }}>{label}</span>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: bg }}>
                <Icon size={15} style={{ color }} />
              </div>
            </div>
            <div style={{ fontSize: '28px', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--foreground)', lineHeight: 1 }}>
              {value}
            </div>
          </div>
        ))}
      </div>

      {/* Charts + Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Weekly activity */}
        <div className="lg:col-span-2 rounded-xl p-4" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '14px' }}>Weekly Activity</h3>
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1.5" style={{ fontSize: '11px', color: 'var(--muted-foreground)' }}>
                <span className="w-2 h-2 rounded-sm inline-block" style={{ background: '#4f46e5' }} /> Created
              </span>
              <span className="flex items-center gap-1.5" style={{ fontSize: '11px', color: 'var(--muted-foreground)' }}>
                <span className="w-2 h-2 rounded-sm inline-block" style={{ background: '#10b981' }} /> Completed
              </span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weeklyData} barSize={10} barGap={4}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: '8px', fontSize: '12px' }}
                cursor={{ fill: 'rgba(79,70,229,0.05)' }}
              />
              <Bar dataKey="created" fill="#4f46e5" radius={[3, 3, 0, 0]} />
              <Bar dataKey="completed" fill="#10b981" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Status breakdown */}
        <div className="rounded-xl p-4" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <h3 className="mb-4" style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '14px' }}>Status Breakdown</h3>
          <div className="flex justify-center mb-3">
            <PieChart width={130} height={130}>
              <Pie data={statusChartData} cx={60} cy={60} innerRadius={38} outerRadius={58} dataKey="value" strokeWidth={0}>
                {statusChartData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
            </PieChart>
          </div>
          <div className="space-y-2">
            {statusChartData.map(s => (
              <div key={s.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                  <span style={{ fontSize: '12px', color: 'var(--muted-foreground)' }}>{s.name}</span>
                </div>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--foreground)' }}>{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Projects + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Projects */}
        <div className="rounded-xl p-4" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '14px' }}>Projects</h3>
            <span style={{ fontSize: '12px', color: 'var(--muted-foreground)' }}>{projects.length} active</span>
          </div>
          <div className="space-y-3">
            {projectStats.map(p => (
              <button
                key={p.id}
                onClick={() => setSelectedProject(p.id)}
                className="w-full rounded-lg p-3 text-left transition-colors"
                style={{ border: '1px solid var(--border)', background: 'var(--background)' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = p.color; e.currentTarget.style.background = 'var(--card)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.background = 'var(--background)' }}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm" style={{ background: p.color }} />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--foreground)' }}>{p.name}</span>
                  </div>
                  <div className="flex items-center gap-1" style={{ color: 'var(--muted-foreground)', fontSize: '12px' }}>
                    <span>{p.done}/{p.taskCount}</span>
                    <ArrowRight size={12} />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--muted)' }}>
                    <div className="h-full rounded-full transition-all" style={{ width: `${p.progress}%`, background: p.color }} />
                  </div>
                  <span style={{ fontSize: '11px', fontWeight: 600, color: p.color, minWidth: 32, textAlign: 'right' }}>{p.progress}%</span>
                </div>
                <div className="flex -space-x-1.5 mt-2">
                  {p.memberIds?.slice(0, 4).map(uid => {
                    const u = users.find(u => u.id === uid)
                    if (!u) return null
                    return (
                      <div key={uid} title={u.name} className="w-5 h-5 rounded-full border-2 flex items-center justify-center"
                        style={{ background: u.color, borderColor: 'var(--card)', fontSize: '8px', color: '#fff', fontWeight: 700 }}>
                        {u.initials[0]}
                      </div>
                    )
                  })}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Recent activity */}
        <div className="rounded-xl p-4" style={{ background: 'var(--card)', border: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '14px' }}>Recent Activity</h3>
            <div className="w-2 h-2 rounded-full bg-green-400" title="Live" />
          </div>
          <div className="space-y-3">
            {recentActivity.length === 0 && (
              <div className="py-8 text-center" style={{ color: 'var(--muted-foreground)', fontSize: '13px' }}>No recent activity</div>
            )}
            {recentActivity.map(n => (
              <div key={n.id} className="flex items-start gap-3">
                <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: n.userColor, fontSize: '10px', color: '#fff', fontWeight: 700 }}>
                  {n.userName.split(' ').map(w => w[0]).join('').slice(0, 2)}
                </div>
                <div className="flex-1 min-w-0">
                  <p style={{ fontSize: '13px', color: 'var(--foreground)', lineHeight: 1.4 }}>
                    <span style={{ fontWeight: 600 }}>{n.userName}</span>{' '}
                    <span style={{ color: 'var(--muted-foreground)' }}>{n.message}</span>
                  </p>
                  <div className="flex items-center gap-1 mt-0.5" style={{ color: 'var(--muted-foreground)', fontSize: '11px' }}>
                    <Clock size={10} />
                    {formatDistanceToNow(new Date(n.timestamp), { addSuffix: true })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}