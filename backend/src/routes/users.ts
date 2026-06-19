import { Router } from 'express'
import { query, queryOne } from '../db/pool.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import type { User } from '../types/index.js'

const router = Router()
router.use(requireAuth)

// GET /users — listar todos los usuarios (para asignaciones)
router.get('/', async (req, res) => {
  const users = await query<Omit<User, 'password'>>(
    `SELECT id, name, email, initials, color, role, is_active, created_at
     FROM users
     WHERE is_active = TRUE
     ORDER BY name`
  )
  res.json({ users })
})

// GET /users/:id
router.get('/:id', async (req, res) => {
  const user = await queryOne<Omit<User, 'password'>>(
    `SELECT id, name, email, initials, color, role, is_active, created_at
     FROM users WHERE id = $1`,
    [req.params.id]
  )
  if (!user) {
    res.status(404).json({ error: 'Usuario no encontrado' })
    return
  }
  res.json({ user })
})

// PATCH /users/:id — actualizar perfil (solo el propio usuario o admin)
router.patch('/:id', async (req, res) => {
  if (req.user!.userId !== req.params.id && req.user!.role !== 'admin') {
    res.status(403).json({ error: 'Sin permisos' })
    return
  }

  const { name, color } = req.body
  const [user] = await query<Omit<User, 'password'>>(
    `UPDATE users
     SET name  = COALESCE($1, name),
         color = COALESCE($2, color)
     WHERE id = $3
     RETURNING id, name, email, initials, color, role, is_active`,
    [name ?? null, color ?? null, req.params.id]
  )
  res.json({ user })
})

// GET /users/notifications — notificaciones del usuario actual
router.get('/me/notifications', async (req, res) => {
  const notifs = await query(
    `SELECT n.*,
            json_build_object('id', u.id, 'name', u.name, 'initials', u.initials, 'color', u.color) AS actor
     FROM notifications n
     JOIN users u ON u.id = n.actor_id
     WHERE n.user_id = $1
     ORDER BY n.created_at DESC
     LIMIT 50`,
    [req.user!.userId]
  )
  res.json({ notifications: notifs })
})

// PATCH /users/me/notifications/read
router.patch('/me/notifications/read', async (req, res) => {
  await query(
    `UPDATE notifications SET is_read = TRUE WHERE user_id = $1`,
    [req.user!.userId]
  )
  res.json({ ok: true })
})

export default router
