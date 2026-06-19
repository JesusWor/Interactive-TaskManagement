import { useState } from 'react'
import { X } from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { TaskStatus, Priority } from '../../types'
import { STATUS_OPTIONS, PRIORITY_OPTIONS } from '../constant/taskConfig'

export function CreateTaskModal({ onClose, defaultProjectId }: { onClose: () => void; defaultProjectId?: string | null }) {
  const { state, createTask } = useApp()
  const { projects, users, currentUser: cu } = state

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [priority, setPriority] = useState<Priority>('medium')
  const [assigneeId, setAssigneeId] = useState<string>(cu?.id ?? '')
  const [projectId, setProjectId] = useState<string>(defaultProjectId ?? projects[0]?.id ?? '')
  const [dueDate, setDueDate] = useState('')
  const [tags, setTags] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !projectId) return

    createTask({
      title: title.trim(),
      description,
      status,
      priority,
      assigneeId: assigneeId || null,
      projectId,
      subtasks: [],
      notes: [],
      tags: tags.split(',').map(t => t.trim()).filter(Boolean),
      dueDate: dueDate || null,
      order: Date.now(),
    })
    onClose()
  }

  const selectedStatus = STATUS_OPTIONS.find(s => s.value === status)!
  const selectedPriority = PRIORITY_OPTIONS.find(p => p.value === priority)!

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.5)' }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="w-full max-w-lg rounded-xl overflow-hidden"
        style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: '0 24px 80px rgba(0,0,0,0.18)' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '16px', color: 'var(--foreground)' }}>
            Create New Task
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-md hover:bg-accent transition-colors" style={{ color: 'var(--muted-foreground)' }}>
            <X size={16} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Title */}
          <div>
            <input
              autoFocus
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Task title*"
              required
              className="w-full outline-none"
              style={{
                fontSize: '17px',
                fontWeight: 600,
                fontFamily: 'var(--font-display)',
                color: 'var(--foreground)',
                background: 'transparent',
                border: 'none',
                borderBottom: '2px solid var(--border)',
                paddingBottom: '8px',
              }}
              onFocus={e => { e.target.style.borderBottomColor = 'var(--primary)' }}
              onBlur={e => { e.target.style.borderBottomColor = 'var(--border)' }}
            />
          </div>

          {/* Description */}
          <div>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Add a description (optional)…"
              rows={2}
              className="w-full px-0 outline-none resize-none"
              style={{
                fontSize: '13px',
                color: 'var(--foreground)',
                background: 'transparent',
                border: 'none',
                lineHeight: 1.6,
              }}
            />
          </div>

          <div style={{ height: '1px', background: 'var(--border)' }} />

          {/* Meta row */}
          <div className="grid grid-cols-2 gap-3">
            {/* Project */}
            <div>
              <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '6px' }}>Project</label>
              <select
                value={projectId}
                onChange={e => setProjectId(e.target.value)}
                required
                className="w-full px-2.5 py-1.5 rounded-md outline-none appearance-none"
                style={{ background: 'var(--muted)', border: '1px solid var(--border)', fontSize: '13px', color: 'var(--foreground)' }}
              >
                {projects.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>

            {/* Assignee */}
            <div>
              <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '6px' }}>Assignee</label>
              <select
                value={assigneeId}
                onChange={e => setAssigneeId(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-md outline-none appearance-none"
                style={{ background: 'var(--muted)', border: '1px solid var(--border)', fontSize: '13px', color: 'var(--foreground)' }}
              >
                <option value="">Unassigned</option>
                {users.map((u: any) => <option key={u.id} value={u.id}>{u.name}</option>)}
              </select>
            </div>

            {/* Status */}
            <div>
              <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '6px' }}>Status</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as TaskStatus)}
                className="w-full px-2.5 py-1.5 rounded-md outline-none appearance-none"
                style={{ background: selectedStatus.color + '15', border: `1px solid ${selectedStatus.color}40`, fontSize: '13px', color: selectedStatus.color, fontWeight: 500 }}
              >
                {STATUS_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>

            {/* Priority */}
            <div>
              <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '6px' }}>Priority</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as Priority)}
                className="w-full px-2.5 py-1.5 rounded-md outline-none appearance-none"
                style={{ background: selectedPriority.color + '15', border: `1px solid ${selectedPriority.color}40`, fontSize: '13px', color: selectedPriority.color, fontWeight: 500 }}
              >
                {PRIORITY_OPTIONS.map(p => <option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
            </div>

            {/* Due date */}
            <div>
              <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '6px' }}>Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-md outline-none"
                style={{ background: 'var(--muted)', border: '1px solid var(--border)', fontSize: '13px', color: 'var(--foreground)' }}
              />
            </div>

            {/* Tags */}
            <div>
              <label style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '6px' }}>Tags</label>
              <input
                value={tags}
                onChange={e => setTags(e.target.value)}
                placeholder="design, bug, feature"
                className="w-full px-2.5 py-1.5 rounded-md outline-none"
                style={{ background: 'var(--muted)', border: '1px solid var(--border)', fontSize: '13px', color: 'var(--foreground)' }}
              />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 rounded-md"
              style={{ border: '1px solid var(--border)', fontSize: '13px', fontWeight: 500, color: 'var(--muted-foreground)', background: 'transparent' }}
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!title.trim()}
              className="flex-1 py-2 rounded-md"
              style={{
                background: title.trim() ? 'var(--primary)' : 'var(--muted)',
                color: title.trim() ? '#fff' : 'var(--muted-foreground)',
                fontWeight: 600, fontSize: '13px', border: 'none',
              }}
            >
              Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}