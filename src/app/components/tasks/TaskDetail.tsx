import { useState } from 'react'
import {
  X, Flag, Calendar, User, Tag, ChevronDown, Plus, Trash2, Check,
  FileText, MessageSquare, CheckSquare, Edit3, ExternalLink, AlertCircle,
  MoreHorizontal, Clock,
} from 'lucide-react'
import { useApp } from '../../context/AppContext'
import type { Task } from '../../types'
import { format } from 'date-fns'
import { STATUS_CONFIG, PRIORITY_CONFIG, STATUSES, PRIORITIES } from '../constant/taskConfig'

type Tab = 'subtasks' | 'notes' | 'details'

export function TaskDetail() {
  const { state, setSelectedTask, updateTask, deleteTask, toggleSubtask, addNote, addSubtask, deleteSubtask } = useApp()
  const { selectedTaskId, tasks, users, projects, currentUser } = state

  const task = selectedTaskId ? tasks.find(t => t.id === selectedTaskId) : null

  const [activeTab, setActiveTab] = useState<Tab>('subtasks')
  const [editingTitle, setEditingTitle] = useState(false)
  const [titleValue, setTitleValue] = useState('')
  const [editingDesc, setEditingDesc] = useState(false)
  const [descValue, setDescValue] = useState('')
  const [newSubtask, setNewSubtask] = useState('')
  const [addingSubtask, setAddingSubtask] = useState(false)
  const [noteContent, setNoteContent] = useState('')
  const [showStatusMenu, setShowStatusMenu] = useState(false)
  const [showPriorityMenu, setShowPriorityMenu] = useState(false)
  const [showAssigneeMenu, setShowAssigneeMenu] = useState(false)

  if (!task) return null

  const project = projects.find(p => p.id === task.projectId)
  const assignee = task.assigneeId ? users.find(u => u.id === task.assigneeId) : null
  const statusConf = STATUS_CONFIG[task.status]
  const priorityConf = PRIORITY_CONFIG[task.priority]
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'

  const subtaskDone = task.subtasks.filter(s => s.completed).length
  const subtaskTotal = task.subtasks.length
  const progress = subtaskTotal > 0 ? Math.round((subtaskDone / subtaskTotal) * 100) : null

  const handleTitleSave = () => {
    if (titleValue.trim()) updateTask(task.id, { title: titleValue.trim() })
    setEditingTitle(false)
  }

  const handleDescSave = () => {
    updateTask(task.id, { description: descValue })
    setEditingDesc(false)
  }

  const handleAddSubtask = () => {
    if (newSubtask.trim()) {
      addSubtask(task.id, newSubtask.trim())
      setNewSubtask('')
      setAddingSubtask(false)
    }
  }

  const handleAddNote = () => {
    if (noteContent.trim()) {
      addNote(task.id, noteContent.trim())
      setNoteContent('')
    }
  }

  return (
    <div
      className="flex flex-col h-full"
      style={{ background: 'var(--card)', borderLeft: '1px solid var(--border)', width: 420 }}
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 flex-shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-2">
          {project && (
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded" style={{ background: project.color + '20', fontSize: '11px', fontWeight: 500, color: project.color }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: project.color }} />
              {project.name}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={() => deleteTask(task.id)}
            className="p-1.5 rounded hover:bg-red-50 transition-colors"
            style={{ color: '#ef4444' }}
            title="Delete task"
          >
            <Trash2 size={14} />
          </button>
          <button
            onClick={() => setSelectedTask(null)}
            className="p-1.5 rounded hover:bg-accent transition-colors"
            style={{ color: 'var(--muted-foreground)' }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'none' }}>
        {/* Title */}
        <div className="px-4 pt-4 pb-3">
          {editingTitle ? (
            <textarea
              autoFocus
              value={titleValue}
              onChange={e => setTitleValue(e.target.value)}
              onBlur={handleTitleSave}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleTitleSave() } if (e.key === 'Escape') setEditingTitle(false) }}
              className="w-full outline-none resize-none rounded-md px-2 py-1"
              style={{ fontSize: '16px', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--foreground)', border: '1px solid var(--primary)', background: 'var(--accent)', lineHeight: 1.4 }}
              rows={2}
            />
          ) : (
            <button
              className="w-full text-left group/title"
              onClick={() => { setTitleValue(task.title); setEditingTitle(true) }}
            >
              <h2 style={{ fontSize: '16px', fontWeight: 700, fontFamily: 'var(--font-display)', color: 'var(--foreground)', lineHeight: 1.4 }}>
                {task.title}
                <Edit3 size={13} className="inline-block ml-2 opacity-0 group-hover/title:opacity-40 transition-opacity align-middle" />
              </h2>
            </button>
          )}

          {/* Timestamps */}
          <div className="flex items-center gap-3 mt-2" style={{ color: 'var(--muted-foreground)', fontSize: '11px' }}>
            <span>Created {format(new Date(task.createdAt), 'MMM d, yyyy')}</span>
            <span>·</span>
            <span>Updated {format(new Date(task.updatedAt), 'MMM d')}</span>
          </div>
        </div>

        {/* Meta grid */}
        <div className="px-4 pb-4 grid grid-cols-2 gap-2">
          {/* Status */}
          <div className="relative">
            <label style={{ fontSize: '10px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '4px' }}>Status</label>
            <button
              onClick={() => { setShowStatusMenu(!showStatusMenu); setShowPriorityMenu(false); setShowAssigneeMenu(false) }}
              className="w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-md"
              style={{ background: statusConf.bg, border: `1px solid ${statusConf.color}30`, fontSize: '12px', fontWeight: 500, color: statusConf.color }}
            >
              <span className="w-2 h-2 rounded-full" style={{ background: statusConf.color }} />
              {statusConf.label}
              <ChevronDown size={11} className="ml-auto" />
            </button>
            {showStatusMenu && (
              <div className="absolute top-full left-0 mt-1 z-30 rounded-lg overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', minWidth: '100%' }}>
                {STATUSES.map(s => (
                  <button key={s} onClick={() => { updateTask(task.id, { status: s }); setShowStatusMenu(false) }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-accent text-left"
                    style={{ fontSize: '12px', color: task.status === s ? STATUS_CONFIG[s].color : 'var(--foreground)', fontWeight: task.status === s ? 600 : 400 }}>
                    <span className="w-2 h-2 rounded-full" style={{ background: STATUS_CONFIG[s].color }} />
                    {STATUS_CONFIG[s].label}
                    {task.status === s && <Check size={11} className="ml-auto" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Priority */}
          <div className="relative">
            <label style={{ fontSize: '10px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '4px' }}>Priority</label>
            <button
              onClick={() => { setShowPriorityMenu(!showPriorityMenu); setShowStatusMenu(false); setShowAssigneeMenu(false) }}
              className="w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-md"
              style={{ background: priorityConf.bg, border: `1px solid ${priorityConf.color}30`, fontSize: '12px', fontWeight: 500, color: priorityConf.color }}
            >
              <Flag size={11} />
              {priorityConf.label}
              <ChevronDown size={11} className="ml-auto" />
            </button>
            {showPriorityMenu && (
              <div className="absolute top-full left-0 mt-1 z-30 rounded-lg overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', minWidth: '100%' }}>
                {PRIORITIES.map(p => (
                  <button key={p} onClick={() => { updateTask(task.id, { priority: p }); setShowPriorityMenu(false) }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-accent text-left"
                    style={{ fontSize: '12px', color: task.priority === p ? PRIORITY_CONFIG[p].color : 'var(--foreground)', fontWeight: task.priority === p ? 600 : 400 }}>
                    <Flag size={11} style={{ color: PRIORITY_CONFIG[p].color }} />
                    {PRIORITY_CONFIG[p].label}
                    {task.priority === p && <Check size={11} className="ml-auto" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Assignee */}
          <div className="relative">
            <label style={{ fontSize: '10px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '4px' }}>Assignee</label>
            <button
              onClick={() => { setShowAssigneeMenu(!showAssigneeMenu); setShowStatusMenu(false); setShowPriorityMenu(false) }}
              className="w-full flex items-center gap-1.5 px-2.5 py-1.5 rounded-md"
              style={{ background: 'var(--muted)', border: '1px solid var(--border)', fontSize: '12px', fontWeight: 500, color: 'var(--foreground)' }}
            >
              {assignee ? (
                <>
                  <div className="w-4 h-4 rounded-full flex-shrink-0 flex items-center justify-center" style={{ background: assignee.color, fontSize: '8px', color: '#fff', fontWeight: 700 }}>
                    {assignee.initials[0]}
                  </div>
                  <span className="truncate">{assignee.name.split(' ')[0]}</span>
                </>
              ) : (
                <>
                  <User size={11} style={{ color: 'var(--muted-foreground)' }} />
                  <span style={{ color: 'var(--muted-foreground)' }}>Unassigned</span>
                </>
              )}
              <ChevronDown size={11} className="ml-auto flex-shrink-0" />
            </button>
            {showAssigneeMenu && (
              <div className="absolute top-full left-0 mt-1 z-30 rounded-lg overflow-hidden" style={{ background: 'var(--card)', border: '1px solid var(--border)', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', minWidth: '160px' }}>
                <button onClick={() => { updateTask(task.id, { assigneeId: null }); setShowAssigneeMenu(false) }}
                  className="w-full flex items-center gap-2 px-3 py-2 hover:bg-accent text-left"
                  style={{ fontSize: '12px', color: 'var(--muted-foreground)' }}>
                  <User size={11} /> Unassigned
                </button>
                {users.map(u => (
                  <button key={u.id} onClick={() => { updateTask(task.id, { assigneeId: u.id }); setShowAssigneeMenu(false) }}
                    className="w-full flex items-center gap-2 px-3 py-2 hover:bg-accent text-left"
                    style={{ fontSize: '12px', color: task.assigneeId === u.id ? u.color : 'var(--foreground)', fontWeight: task.assigneeId === u.id ? 600 : 400 }}>
                    <div className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center" style={{ background: u.color, fontSize: '8px', color: '#fff', fontWeight: 700 }}>
                      {u.initials}
                    </div>
                    {u.name}
                    {task.assigneeId === u.id && <Check size={11} className="ml-auto" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Due date */}
          <div>
            <label style={{ fontSize: '10px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '4px' }}>Due Date</label>
            <div className="relative">
              <Calendar size={11} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: isOverdue ? '#ef4444' : 'var(--muted-foreground)', pointerEvents: 'none' }} />
              <input
                type="date"
                value={task.dueDate ?? ''}
                onChange={e => updateTask(task.id, { dueDate: e.target.value || null })}
                className="w-full pl-7 pr-2 py-1.5 rounded-md outline-none"
                style={{
                  background: isOverdue ? '#fef2f2' : 'var(--muted)',
                  border: `1px solid ${isOverdue ? '#fca5a5' : 'var(--border)'}`,
                  fontSize: '12px',
                  color: isOverdue ? '#ef4444' : 'var(--foreground)',
                  fontWeight: isOverdue ? 600 : 400,
                }}
              />
            </div>
            {isOverdue && (
              <div className="flex items-center gap-1 mt-1" style={{ fontSize: '10px', color: '#ef4444' }}>
                <AlertCircle size={10} /> Overdue
              </div>
            )}
          </div>
        </div>

        {/* Progress bar (if subtasks exist) */}
        {progress !== null && (
          <div className="px-4 pb-3">
            <div className="flex items-center justify-between mb-1.5">
              <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Progress</span>
              <span style={{ fontSize: '12px', fontWeight: 700, color: progress === 100 ? '#10b981' : 'var(--primary)' }}>{progress}%</span>
            </div>
            <div className="w-full h-2 rounded-full overflow-hidden" style={{ background: 'var(--muted)' }}>
              <div
                className="h-full rounded-full transition-all"
                style={{ width: `${progress}%`, background: progress === 100 ? '#10b981' : 'var(--primary)' }}
              />
            </div>
            <p style={{ fontSize: '10px', color: 'var(--muted-foreground)', marginTop: 4 }}>
              {subtaskDone} of {subtaskTotal} subtasks completed
            </p>
          </div>
        )}

        <div style={{ height: '1px', background: 'var(--border)', margin: '0 16px' }} />

        {/* Tabs */}
        <div className="flex px-4 pt-3" style={{ borderBottom: '1px solid var(--border)' }}>
          {([
            { id: 'subtasks' as Tab, label: 'Subtasks', icon: CheckSquare, count: task.subtasks.length },
            { id: 'notes' as Tab, label: 'Notes', icon: MessageSquare, count: task.notes.length },
            { id: 'details' as Tab, label: 'Details', icon: FileText },
          ]).map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className="flex items-center gap-1.5 px-3 py-2 mr-1 rounded-t-md transition-colors"
              style={{
                fontSize: '12px',
                fontWeight: activeTab === id ? 600 : 400,
                color: activeTab === id ? 'var(--primary)' : 'var(--muted-foreground)',
                borderBottom: activeTab === id ? '2px solid var(--primary)' : '2px solid transparent',
                marginBottom: -1,
                background: 'transparent',
              }}
            >
              <Icon size={13} />
              {label}
              {count !== undefined && count > 0 && (
                <span className="px-1 rounded" style={{ fontSize: '10px', background: activeTab === id ? 'var(--accent)' : 'var(--muted)', color: activeTab === id ? 'var(--primary)' : 'var(--muted-foreground)', fontWeight: 700 }}>
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="px-4 py-3">
          {/* Subtasks tab */}
          {activeTab === 'subtasks' && (
            <div>
              <div className="space-y-1.5">
                {task.subtasks.map(st => (
                  <div key={st.id} className="group flex items-center gap-2.5 py-1.5 px-2 rounded-md hover:bg-accent transition-colors">
                    <button onClick={() => toggleSubtask(task.id, st.id)} className="flex-shrink-0">
                      {st.completed
                        ? <CheckSquare size={15} style={{ color: '#10b981' }} />
                        : <div className="w-3.5 h-3.5 rounded border-2 flex-shrink-0" style={{ borderColor: 'var(--border)' }} />
                      }
                    </button>
                    <span style={{
                      fontSize: '13px',
                      flex: 1,
                      color: st.completed ? 'var(--muted-foreground)' : 'var(--foreground)',
                      textDecoration: st.completed ? 'line-through' : 'none',
                    }}>
                      {st.title}
                    </span>
                    <button
                      onClick={() => deleteSubtask(task.id, st.id)}
                      className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-red-50 transition-opacity"
                      style={{ color: '#ef4444' }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>

              {addingSubtask ? (
                <div className="flex items-center gap-2 mt-2">
                  <div className="w-3.5 h-3.5 rounded border-2 flex-shrink-0" style={{ borderColor: 'var(--border)' }} />
                  <input
                    autoFocus
                    value={newSubtask}
                    onChange={e => setNewSubtask(e.target.value)}
                    onKeyDown={e => {
                      if (e.key === 'Enter') handleAddSubtask()
                      if (e.key === 'Escape') { setNewSubtask(''); setAddingSubtask(false) }
                    }}
                    onBlur={() => { if (!newSubtask.trim()) setAddingSubtask(false) }}
                    placeholder="Subtask title…"
                    className="flex-1 outline-none py-1"
                    style={{ fontSize: '13px', color: 'var(--foreground)', background: 'transparent', border: 'none', borderBottom: '1px solid var(--primary)' }}
                  />
                  <button onClick={handleAddSubtask} className="p-1 rounded" style={{ background: 'var(--primary)', color: '#fff' }}>
                    <Check size={11} />
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setAddingSubtask(true)}
                  className="flex items-center gap-1.5 mt-2 px-2 py-1.5 rounded-md hover:bg-accent transition-colors"
                  style={{ fontSize: '12px', color: 'var(--muted-foreground)' }}
                >
                  <Plus size={12} /> Add subtask
                </button>
              )}
            </div>
          )}

          {/* Notes tab */}
          {activeTab === 'notes' && (
            <div>
              <div className="space-y-3 mb-4">
                {task.notes.length === 0 && (
                  <p style={{ fontSize: '13px', color: 'var(--muted-foreground)', textAlign: 'center', padding: '20px 0' }}>No notes yet</p>
                )}
                {task.notes.map(note => (
                  <div key={note.id} className="rounded-lg p-3" style={{ background: 'var(--muted)', border: '1px solid var(--border)' }}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: note.authorColor, fontSize: '8px', color: '#fff', fontWeight: 700 }}>
                        {note.authorInitials}
                      </div>
                      <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--foreground)' }}>{note.authorName}</span>
                      <span style={{ fontSize: '11px', color: 'var(--muted-foreground)', marginLeft: 'auto' }}>
                        {format(new Date(note.createdAt), 'MMM d, HH:mm')}
                      </span>
                    </div>
                    <p style={{ fontSize: '13px', color: 'var(--foreground)', lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{note.content}</p>
                  </div>
                ))}
              </div>

              {/* Add note */}
              <div className="rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)' }}>
                <textarea
                  value={noteContent}
                  onChange={e => setNoteContent(e.target.value)}
                  placeholder="Write a note or comment…"
                  rows={3}
                  className="w-full px-3 py-2.5 outline-none resize-none"
                  style={{ fontSize: '13px', color: 'var(--foreground)', background: 'var(--card)', border: 'none', borderBottom: '1px solid var(--border)' }}
                />
                <div className="flex items-center justify-between px-3 py-2" style={{ background: 'var(--muted)' }}>
                  {currentUser && (
                    <div className="flex items-center gap-1.5">
                      <div className="w-5 h-5 rounded-full flex items-center justify-center" style={{ background: currentUser.color, fontSize: '8px', color: '#fff', fontWeight: 700 }}>
                        {currentUser.initials}
                      </div>
                      <span style={{ fontSize: '11px', color: 'var(--muted-foreground)' }}>{currentUser.name}</span>
                    </div>
                  )}
                  <button
                    onClick={handleAddNote}
                    disabled={!noteContent.trim()}
                    className="px-3 py-1 rounded text-xs"
                    style={{
                      background: noteContent.trim() ? 'var(--primary)' : 'var(--muted)',
                      color: noteContent.trim() ? '#fff' : 'var(--muted-foreground)',
                      fontWeight: 600,
                      border: 'none',
                      fontSize: '12px',
                    }}
                  >
                    Add note
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Details tab */}
          {activeTab === 'details' && (
            <div>
              {/* Description */}
              <div className="mb-4">
                <label style={{ fontSize: '10px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '8px' }}>Description</label>
                {editingDesc ? (
                  <div>
                    <textarea
                      autoFocus
                      value={descValue}
                      onChange={e => setDescValue(e.target.value)}
                      rows={5}
                      className="w-full px-3 py-2 rounded-md outline-none resize-none"
                      style={{ fontSize: '13px', color: 'var(--foreground)', background: 'var(--card)', border: '1px solid var(--primary)', lineHeight: 1.6 }}
                    />
                    <div className="flex gap-2 mt-2">
                      <button onClick={handleDescSave} className="px-3 py-1 rounded text-xs" style={{ background: 'var(--primary)', color: '#fff', fontWeight: 600, border: 'none', fontSize: '12px' }}>Save</button>
                      <button onClick={() => setEditingDesc(false)} className="px-3 py-1 rounded text-xs" style={{ background: 'var(--muted)', color: 'var(--muted-foreground)', fontWeight: 500, border: 'none', fontSize: '12px' }}>Cancel</button>
                    </div>
                  </div>
                ) : (
                  <button className="w-full text-left group/desc" onClick={() => { setDescValue(task.description); setEditingDesc(true) }}>
                    <p style={{ fontSize: '13px', color: task.description ? 'var(--foreground)' : 'var(--muted-foreground)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                      {task.description || 'Add a description…'}
                    </p>
                    <Edit3 size={11} className="mt-1 opacity-0 group-hover/desc:opacity-40 transition-opacity" />
                  </button>
                )}
              </div>

              {/* Tags */}
              <div className="mb-4">
                <label style={{ fontSize: '10px', fontWeight: 600, color: 'var(--muted-foreground)', textTransform: 'uppercase', letterSpacing: '0.06em', display: 'block', marginBottom: '8px' }}>Tags</label>
                <div className="flex flex-wrap gap-1.5">
                  {task.tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1 px-2 py-0.5 rounded-full" style={{ background: 'var(--accent)', color: 'var(--primary)', fontSize: '12px', fontWeight: 500 }}>
                      {tag}
                      <button onClick={() => updateTask(task.id, { tags: task.tags.filter(t => t !== tag) })} style={{ color: 'var(--primary)', opacity: 0.6 }}>
                        <X size={10} />
                      </button>
                    </span>
                  ))}
                  <TagInput onAdd={tag => { if (!task.tags.includes(tag)) updateTask(task.id, { tags: [...task.tags, tag] }) }} />
                </div>
              </div>

              {/* Project info */}
              {project && (
                <div className="rounded-lg p-3" style={{ background: 'var(--muted)', border: '1px solid var(--border)' }}>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-sm" style={{ background: project.color }} />
                    <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--foreground)' }}>{project.name}</span>
                  </div>
                  {project.description && (
                    <p style={{ fontSize: '12px', color: 'var(--muted-foreground)', marginTop: 4 }}>{project.description}</p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function TagInput({ onAdd }: { onAdd: (tag: string) => void }) {
  const [adding, setAdding] = useState(false)
  const [value, setValue] = useState('')

  const submit = () => {
    const tag = value.trim().toLowerCase()
    if (tag) { onAdd(tag); setValue('') }
    setAdding(false)
  }

  if (!adding) {
    return (
      <button onClick={() => setAdding(true)} className="flex items-center gap-1 px-2 py-0.5 rounded-full hover:bg-accent transition-colors"
        style={{ border: '1px dashed var(--border)', fontSize: '12px', color: 'var(--muted-foreground)' }}>
        <Plus size={11} /> Add tag
      </button>
    )
  }

  return (
    <input
      autoFocus
      value={value}
      onChange={e => setValue(e.target.value)}
      onKeyDown={e => { if (e.key === 'Enter') submit(); if (e.key === 'Escape') setAdding(false) }}
      onBlur={submit}
      placeholder="tag name"
      className="px-2 py-0.5 rounded-full outline-none"
      style={{ border: '1px solid var(--primary)', fontSize: '12px', color: 'var(--primary)', background: 'var(--accent)', width: 80 }}
    />
  )
}