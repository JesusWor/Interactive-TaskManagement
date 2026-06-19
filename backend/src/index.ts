import 'dotenv/config'
import http from 'http'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import { WebSocketServer } from 'ws'
import { pool } from './db/pool.js'
import { wsManager } from './websocket/manager.js'
import authRoutes    from './routes/auth.js'
import projectRoutes from './routes/projects.js'
import taskRoutes    from './routes/tasks.js'
import userRoutes    from './routes/users.js'

const app = express()
const PORT = Number(process.env.PORT ?? 4000)

// ─── Seguridad ────────────────────────────────────────────────────────────────
app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL ?? 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json({ limit: '1mb' }))

// Rate limiting global (100 req / minuto por IP)
app.use(rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Demasiadas solicitudes, intenta más tarde' },
}))

// Rate limiting estricto para auth (20 req / 15 min)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { error: 'Demasiados intentos de autenticación' },
})

app.use('/api/auth', authLimiter, authRoutes)
app.use('/api/projects', projectRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/users', userRoutes)

app.get('/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    res.json({ status: 'ok', db: 'connected', ts: new Date().toISOString() })
  } catch {
    res.status(503).json({ status: 'error', db: 'disconnected' })
  }
})

app.use((_req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' })
})

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[ERROR]', err)
  res.status(500).json({ error: 'Error interno del servidor' })
})

const server = http.createServer(app)

const wss = new WebSocketServer({ server, path: '/ws' })
wsManager.attach(wss)

server.listen(PORT, () => {
  console.log(`
  TaskFlow Backend
  HTTP  → http://localhost:${PORT}
  WS    → ws://localhost:${PORT}/ws
  `)
})

process.on('SIGTERM', async () => {
  console.log('SIGTERM recibido, cerrando...')
  await pool.end()
  server.close(() => process.exit(0))
})
