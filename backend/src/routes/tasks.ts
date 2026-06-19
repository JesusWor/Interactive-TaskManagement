import { Router } from 'express'
import { z } from 'zod'
import { query, queryOne } from '../db/pool.js'
import { requireAuth } from '../middleware/auth.js'
import { wsManager } from '../websocket/manager.js'
import type { Task, Note, Subtask } from '../types/index.js'

const router = Router()
router.use(requireAuth)

const TaskSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().optional(),
  status: z.enum(['backlog', 'todo', 'in-progress', 'review', 'done']).default('todo'),
  priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
  assignee_id: z.string().uuid().nullable().optional(),
  project_id: z.string().uuid(),
  due_date: z.string().nullable().optional(),
  sort_order: z.number().int().default(0),
  tags: z.array(z.string().max(80)).default([]),
})

async function enrichTask(taskId: string): Promise<Task | null> {
  const task = await queryOne<Task>(
    `SELECT t.*,
            COALESCE(ARRAY_AGG(DISTINCT tt.tag) FILTER (WHERE tt.tag IS NOT NULL), '{}') AS tags,
            COUNT(DISTINCT s.id)                                        AS subtask_total,
            COUNT(DISTINCT s.id) FILTER (WHERE s.completed = TRUE)     AS subtask_done,
            CASE WHEN COUNT(DISTINCT s.id) = 0 THEN 0
                 ELSE ROUND(COUNT(DISTINCT s.id) FILTER (WHERE s.completed = TRUE) * 100.0 / COUNT(DISTINCT s.id))
            END                                                         AS progress_pct
     FROM tasks t
     LEFT JOIN task_tags tt ON tt.task_id = t.id
     LEFT JOIN subtasks s   ON s.task_id  = t.id
     WHERE t.id = $1
     GROUP BY t.id`,
    [taskId]
  )
  if (!task) return null

  const subtasks = await query<Subtask>(
    `SELECT * FROM subtasks WHERE task_id = $1 ORDER BY sort_order, created_at`,
    [taskId]
  )
  const notes = await query<Note>(
    `SELECT n.*,
            json_build_object('id', u.id, 'name', u.name, 'initials', u.initials, 'color', u.color) AS author
     FROM notes n
     JOIN users u ON u.id = n.author_id
     WHERE n.task_id = $1
     ORDER BY n.created_at ASC`,
    [taskId]
  )
  return { ...task, subtasks, notes }
}

// GET /tasks?project_id=&status=&priority=&assignee_id=
router.get('/', async (req, res) => {
  const { project_id, status, priority, assignee_id } = req.query

  const conditions: string[] = [
    // solo tareas de proyectos donde el usuario es miembro
    `EXISTS (SELECT 1 FROM project_members pm WHERE pm.project_id = t.project_id AND pm.user_id = $1)`,
  ]
  const params: unknown[] = [req.user!.userId]

  if (project_id) { params.push(project_id); conditions.push(`t.project_id = $${params.length}`) }
  if (status)     { params.push(status);     conditions.push(`t.status = $${params.length}`) }
  if (priority)   { params.push(priority);   conditions.push(`t.priority = $${params.length}`) }
  if (assignee_id){ params.push(assignee_id);conditions.push(`t.assignee_id = $${params.length}`) }

  const rows = await query<Task>(
    `SELECT t.*,
            COALESCE(ARRAY_AGG(DISTINCT tt.tag) FILTER (WHERE tt.tag IS NOT NULL), '{}') AS tags,
            COUNT(DISTINCT s.id)                                        AS subtask_total,
            COUNT(DISTINCT s.id) FILTER (WHERE s.completed = TRUE)     AS subtask_done,
            CASE WHEN COUNT(DISTINCT s.id) = 0 THEN 0
                 ELSE ROUND(COUNT(DISTINCT s.id) FILTER (WHERE s.completed = TRUE) * 100.0 / COUNT(DISTINCT s.id))
            END                                                         AS progress_pct
     FROM tasks t
     LEFT JOIN task_tags tt ON tt.task_id = t.id
     LEFT JOIN subtasks s   ON s.task_id  = t.id
     WHERE ${conditions.join(' AND ')}
     GROUP BY t.id
     ORDER BY t.sort_order, t.created_at DESC`,
    params
  )
  res.json({ tasks: rows })
})

// POST /tasks
router.post('/', async (req, res) => {
  const result = TaskSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() })
    return
  }

  const { tags, ...data } = result.data
  const [task] = await query<Task>(
    `INSERT INTO tasks (title, description, status, priority, assignee_id, project_id, due_date, sort_order, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING *`,
    [data.title, data.description ?? null, data.status, data.priority,
     data.assignee_id ?? null, data.project_id, data.due_date ?? null,
     data.sort_order, req.user!.userId]
  )

  if (tags.length > 0) {
    const values = tags.map((t, i) => `($1, $${i + 2})`).join(',')
    await query(`INSERT INTO task_tags (task_id, tag) VALUES ${values}`, [task.id, ...tags])
  }

  const full = await enrichTask(task.id)
  wsManager.broadcast({ event: 'task:created', data: full! })
  res.status(201).json({ task: full })
})

// GET /tasks/:id
router.get('/:id', async (req, res) => {
  const task = await enrichTask(req.params.id)
  if (!task) {
    res.status(404).json({ error: 'Tarea no encontrada' })
    return
  }
  res.json({ task })
})

// PATCH /tasks/:id
router.patch('/:id', async (req, res) => {
  const existing = await queryOne<Task>(`SELECT * FROM tasks WHERE id = $1`, [req.params.id])
  if (!existing) {
    res.status(404).json({ error: 'Tarea no encontrada' })
    return
  }

  const result = TaskSchema.partial().safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() })
    return
  }

  const { tags, ...data } = result.data

  await query(
    `UPDATE tasks
     SET title       = COALESCE($1, title),
         description = COALESCE($2, description),
         status      = COALESCE($3, status),
         priority    = COALESCE($4, priority),
         assignee_id = CASE WHEN $5::text = '__NULL__' THEN NULL ELSE COALESCE($5::uuid, assignee_id) END,
         due_date    = CASE WHEN $6::text = '__NULL__' THEN NULL ELSE COALESCE($6::date, due_date) END,
         sort_order  = COALESCE($7, sort_order)
     WHERE id = $8`,
    [data.title ?? null, data.description ?? null, data.status ?? null,
     data.priority ?? null,
     req.body.assignee_id === null ? '__NULL__' : data.assignee_id ?? null,
     req.body.due_date    === null ? '__NULL__' : data.due_date    ?? null,
     data.sort_order ?? null, req.params.id]
  )

  if (tags !== undefined) {
    await query(`DELETE FROM task_tags WHERE task_id = $1`, [req.params.id])
    if (tags.length > 0) {
      const values = tags.map((_, i) => `($1, $${i + 2})`).join(',')
      await query(`INSERT INTO task_tags (task_id, tag) VALUES ${values}`, [req.params.id, ...tags])
    }
  }

  const full = await enrichTask(req.params.id)
  wsManager.broadcastToOthers(req.user!.userId, { event: 'task:updated', data: full! })
  res.json({ task: full })
})

// DELETE /tasks/:id
router.delete('/:id', async (req, res) => {
  const task = await queryOne<Task>(`SELECT id, project_id FROM tasks WHERE id = $1`, [req.params.id])
  if (!task) {
    res.status(404).json({ error: 'Tarea no encontrada' })
    return
  }
  await query(`DELETE FROM tasks WHERE id = $1`, [req.params.id])
  wsManager.broadcast({ event: 'task:deleted', data: { id: task.id, project_id: task.project_id } })
  res.json({ ok: true })
})

// ─── Subtasks ────────────────────────────────────────────────────────────────

// POST /tasks/:id/subtasks
router.post('/:id/subtasks', async (req, res) => {
  const { title, sort_order = 0 } = req.body
  if (!title) {
    res.status(400).json({ error: 'title requerido' })
    return
  }
  const [subtask] = await query<Subtask>(
    `INSERT INTO subtasks (task_id, title, sort_order) VALUES ($1, $2, $3) RETURNING *`,
    [req.params.id, title, sort_order]
  )
  const full = await enrichTask(req.params.id)
  wsManager.broadcastToOthers(req.user!.userId, { event: 'task:updated', data: full! })
  res.status(201).json({ subtask })
})

// PATCH /tasks/:taskId/subtasks/:subtaskId/toggle
router.patch('/:taskId/subtasks/:subtaskId/toggle', async (req, res) => {
  const [subtask] = await query<Subtask>(
    `UPDATE subtasks SET completed = NOT completed WHERE id = $1 AND task_id = $2 RETURNING *`,
    [req.params.subtaskId, req.params.taskId]
  )
  if (!subtask) {
    res.status(404).json({ error: 'Subtarea no encontrada' })
    return
  }
  wsManager.broadcast({
    event: 'subtask:toggled',
    data: { task_id: req.params.taskId, subtask_id: subtask.id, completed: subtask.completed },
  })
  res.json({ subtask })
})

// DELETE /tasks/:taskId/subtasks/:subtaskId
router.delete('/:taskId/subtasks/:subtaskId', async (req, res) => {
  await query(
    `DELETE FROM subtasks WHERE id = $1 AND task_id = $2`,
    [req.params.subtaskId, req.params.taskId]
  )
  res.json({ ok: true })
})

// ─── Notes ───────────────────────────────────────────────────────────────────

// GET /tasks/:id/notes
router.get('/:id/notes', async (req, res) => {
  const notes = await query<Note>(
    `SELECT n.*,
            json_build_object('id', u.id, 'name', u.name, 'initials', u.initials, 'color', u.color) AS author
     FROM notes n
     JOIN users u ON u.id = n.author_id
     WHERE n.task_id = $1
     ORDER BY n.created_at ASC`,
    [req.params.id]
  )
  res.json({ notes })
})

// POST /tasks/:id/notes
router.post('/:id/notes', async (req, res) => {
  const { content } = req.body
  if (!content?.trim()) {
    res.status(400).json({ error: 'content requerido' })
    return
  }
  const [note] = await query<Note>(
    `INSERT INTO notes (task_id, author_id, content) VALUES ($1, $2, $3)
     RETURNING *`,
    [req.params.id, req.user!.userId, content.trim()]
  )
  const [noteWithAuthor] = await query<Note>(
    `SELECT n.*,
            json_build_object('id', u.id, 'name', u.name, 'initials', u.initials, 'color', u.color) AS author
     FROM notes n JOIN users u ON u.id = n.author_id WHERE n.id = $1`,
    [note.id]
  )
  wsManager.broadcast({
    event: 'note:created',
    data: { ...noteWithAuthor, task_id: req.params.id },
  })
  res.status(201).json({ note: noteWithAuthor })
})

// DELETE /tasks/:taskId/notes/:noteId
router.delete('/:taskId/notes/:noteId', async (req, res) => {
  await query(
    `DELETE FROM notes WHERE id = $1 AND task_id = $2 AND author_id = $3`,
    [req.params.noteId, req.params.taskId, req.user!.userId]
  )
  res.json({ ok: true })
})

export default router
