import { Router } from 'express'
import { z } from 'zod'
import { query, queryOne } from '../db/pool.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { wsManager } from '../websocket/manager.js'
import type { Project } from '../types/index.js'

const router = Router()
router.use(requireAuth)

const ProjectSchema = z.object({
  name: z.string().min(1).max(150),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).default('#4f46e5'),
  icon: z.string().max(50).default('FolderOpen'),
})

// GET /projects — listar proyectos del usuario actual
router.get('/', async (req, res) => {
  const rows = await query<Project>(
    `SELECT p.*,
            COALESCE(ARRAY_AGG(DISTINCT pm.user_id) FILTER (WHERE pm.user_id IS NOT NULL), '{}') AS member_ids,
            COUNT(DISTINCT t.id)                                       AS task_total,
            COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'done')     AS task_done
     FROM projects p
     JOIN project_members pm_self ON pm_self.project_id = p.id AND pm_self.user_id = $1
     LEFT JOIN project_members pm ON pm.project_id = p.id
     LEFT JOIN tasks t ON t.project_id = p.id
     GROUP BY p.id
     ORDER BY p.created_at DESC`,
    [req.user!.userId]
  )
  res.json({ projects: rows })
})

// POST /projects
router.post('/', async (req, res) => {
  const result = ProjectSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() })
    return
  }

  const { name, description, color, icon } = result.data
  const [project] = await query<Project>(
    `INSERT INTO projects (name, description, color, icon, owner_id)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [name, description ?? null, color, icon, req.user!.userId]
  )

  // El creador se convierte en miembro automáticamente
  await query(
    `INSERT INTO project_members (project_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [project.id, req.user!.userId]
  )

  res.status(201).json({ project: { ...project, member_ids: [req.user!.userId] } })
})

// GET /projects/:id
router.get('/:id', async (req, res) => {
  const project = await queryOne<Project>(
    `SELECT p.*,
            COALESCE(ARRAY_AGG(DISTINCT pm.user_id) FILTER (WHERE pm.user_id IS NOT NULL), '{}') AS member_ids,
            COUNT(DISTINCT t.id)                                       AS task_total,
            COUNT(DISTINCT t.id) FILTER (WHERE t.status = 'done')     AS task_done
     FROM projects p
     JOIN project_members pm_self ON pm_self.project_id = p.id AND pm_self.user_id = $2
     LEFT JOIN project_members pm ON pm.project_id = p.id
     LEFT JOIN tasks t ON t.project_id = p.id
     WHERE p.id = $1
     GROUP BY p.id`,
    [req.params.id, req.user!.userId]
  )
  if (!project) {
    res.status(404).json({ error: 'Proyecto no encontrado o sin acceso' })
    return
  }
  res.json({ project })
})

// PATCH /projects/:id
router.patch('/:id', async (req, res) => {
  const project = await queryOne<Project>(
    `SELECT * FROM projects WHERE id = $1 AND owner_id = $2`,
    [req.params.id, req.user!.userId]
  )
  if (!project) {
    res.status(404).json({ error: 'Proyecto no encontrado o sin permisos' })
    return
  }

  const result = ProjectSchema.partial().safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() })
    return
  }

  const { name, description, color, icon } = result.data
  const [updated] = await query<Project>(
    `UPDATE projects
     SET name = COALESCE($1, name),
         description = COALESCE($2, description),
         color = COALESCE($3, color),
         icon = COALESCE($4, icon)
     WHERE id = $5
     RETURNING *`,
    [name ?? null, description ?? null, color ?? null, icon ?? null, req.params.id]
  )
  res.json({ project: updated })
})

// DELETE /projects/:id
router.delete('/:id', async (req, res) => {
  const project = await queryOne(
    `SELECT id FROM projects WHERE id = $1 AND owner_id = $2`,
    [req.params.id, req.user!.userId]
  )
  if (!project) {
    res.status(404).json({ error: 'Proyecto no encontrado o sin permisos' })
    return
  }
  await query(`DELETE FROM projects WHERE id = $1`, [req.params.id])
  res.json({ ok: true })
})

// POST /projects/:id/members
router.post('/:id/members', async (req, res) => {
  const { user_id } = req.body
  if (!user_id) {
    res.status(400).json({ error: 'user_id requerido' })
    return
  }
  await query(
    `INSERT INTO project_members (project_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING`,
    [req.params.id, user_id]
  )
  res.json({ ok: true })
})

// DELETE /projects/:id/members/:userId
router.delete('/:id/members/:userId', async (req, res) => {
  await query(
    `DELETE FROM project_members WHERE project_id = $1 AND user_id = $2`,
    [req.params.id, req.params.userId]
  )
  res.json({ ok: true })
})

export default router
