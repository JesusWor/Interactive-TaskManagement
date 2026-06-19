import { Router } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import { z } from 'zod'
import { query, queryOne } from '../db/pool.js'
import { requireAuth } from '../middleware/auth.js'
import type { User } from '../types/index.js'

const router = Router()

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

const RegisterSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8),
  color: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(),
})

function makeInitials(name: string): string {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

function signAccess(user: User): string {
  return jwt.sign(
    { userId: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN ?? '7d' } as jwt.SignOptions
  )
}

async function createRefreshToken(userId: string): Promise<string> {
  const raw = crypto.randomBytes(64).toString('hex')
  const hash = crypto.createHash('sha256').update(raw).digest('hex')
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 días

  await query(
    `INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)`,
    [userId, hash, expiresAt]
  )
  return raw
}

// POST /auth/register
router.post('/register', async (req, res) => {
  const result = RegisterSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() })
    return
  }

  const { name, email, password, color } = result.data
  const existing = await queryOne('SELECT id FROM users WHERE email = $1', [email])
  if (existing) {
    res.status(409).json({ error: 'El email ya está registrado' })
    return
  }

  const hashed = await bcrypt.hash(password, 10)
  const initials = makeInitials(name)
  const chosenColor = color ?? '#4f46e5'

  const [user] = await query<User>(
    `INSERT INTO users (name, email, password, initials, color)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, initials, color, role, is_active, created_at, updated_at`,
    [name, email, hashed, initials, chosenColor]
  )

  const accessToken = signAccess(user)
  const refreshToken = await createRefreshToken(user.id)

  res.status(201).json({ user: { ...user, password: undefined }, accessToken, refreshToken })
})

// POST /auth/login
router.post('/login', async (req, res) => {
  const result = LoginSchema.safeParse(req.body)
  if (!result.success) {
    res.status(400).json({ error: result.error.flatten() })
    return
  }

  const { email, password } = result.data
  const row = await queryOne<User & { password: string }>(
    `SELECT id, name, email, password, initials, color, role, is_active, created_at, updated_at
     FROM users WHERE email = $1`,
    [email]
  )

  if (!row || !(await bcrypt.compare(password, row.password))) {
    res.status(401).json({ error: 'Email o contraseña incorrectos' })
    return
  }

  if (!row.is_active) {
    res.status(403).json({ error: 'Cuenta desactivada' })
    return
  }

  const { password: _pw, ...user } = row
  const accessToken = signAccess(user as User)
  const refreshToken = await createRefreshToken(user.id)

  res.json({ user, accessToken, refreshToken })
})

// POST /auth/refresh
router.post('/refresh', async (req, res) => {
  const { refreshToken } = req.body
  if (!refreshToken) {
    res.status(400).json({ error: 'refreshToken requerido' })
    return
  }

  const hash = crypto.createHash('sha256').update(refreshToken).digest('hex')
  const tokenRow = await queryOne<{
    user_id: string; expires_at: string; revoked_at: string | null
  }>(
    `SELECT user_id, expires_at, revoked_at FROM refresh_tokens WHERE token_hash = $1`,
    [hash]
  )

  if (!tokenRow || tokenRow.revoked_at || new Date(tokenRow.expires_at) < new Date()) {
    res.status(401).json({ error: 'Refresh token inválido o expirado' })
    return
  }

  // Rotación: invalidar el token viejo
  await query(`UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1`, [hash])

  const user = await queryOne<User>(
    `SELECT id, name, email, initials, color, role, is_active FROM users WHERE id = $1`,
    [tokenRow.user_id]
  )
  if (!user) {
    res.status(401).json({ error: 'Usuario no encontrado' })
    return
  }

  const newAccess = signAccess(user)
  const newRefresh = await createRefreshToken(user.id)

  res.json({ accessToken: newAccess, refreshToken: newRefresh })
})

// POST /auth/logout
router.post('/logout', requireAuth, async (req, res) => {
  const { refreshToken } = req.body
  if (refreshToken) {
    const hash = crypto.createHash('sha256').update(refreshToken).digest('hex')
    await query(`UPDATE refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1`, [hash])
  }
  res.json({ ok: true })
})

// GET /auth/me
router.get('/me', requireAuth, async (req, res) => {
  const user = await queryOne<User>(
    `SELECT id, name, email, initials, color, role, is_active, created_at, updated_at
     FROM users WHERE id = $1`,
    [req.user!.userId]
  )
  if (!user) {
    res.status(404).json({ error: 'Usuario no encontrado' })
    return
  }
  res.json({ user })
})

export default router
