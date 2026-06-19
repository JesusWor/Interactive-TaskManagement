import { WebSocket, WebSocketServer } from 'ws'
import type { IncomingMessage } from 'http'
import jwt from 'jsonwebtoken'
import type { JwtPayload, WsEvent } from '../types/index.js'

interface AuthedClient {
  ws: WebSocket
  userId: string
  userName: string
}

class WebSocketManager {
  private clients = new Map<string, AuthedClient>()  // userId → client

  attach(wss: WebSocketServer): void {
    wss.on('connection', (ws: WebSocket, req: IncomingMessage) => {
      // Token viene como query param: ws://host?token=xxx
      const url = new URL(req.url ?? '', 'http://localhost')
      const token = url.searchParams.get('token')

      if (!token) {
        ws.close(4001, 'Token requerido')
        return
      }

      let payload: JwtPayload
      try {
        payload = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload
      } catch {
        ws.close(4001, 'Token inválido')
        return
      }

      const client: AuthedClient = { ws, userId: payload.userId, userName: payload.email }
      this.clients.set(payload.userId, client)
      console.log(`[WS] conectado: ${payload.email} (${payload.userId})`)

      // Notificar presencia
      this.broadcast({ event: 'presence', data: { online_user_ids: this.getOnlineIds() } })
      this.broadcastToOthers(payload.userId, {
        event: 'user:joined',
        data: { user_id: payload.userId, name: payload.email },
      })

      ws.on('close', () => {
        this.clients.delete(payload.userId)
        console.log(`[WS] desconectado: ${payload.email}`)
        this.broadcast({ event: 'presence', data: { online_user_ids: this.getOnlineIds() } })
        this.broadcastToOthers(payload.userId, {
          event: 'user:left',
          data: { user_id: payload.userId },
        })
      })

      ws.on('error', (err) => {
        console.error(`[WS] error cliente ${payload.userId}:`, err.message)
      })
    })
  }

  /** Enviar evento a TODOS los clientes conectados */
  broadcast(event: WsEvent): void {
    const msg = JSON.stringify(event)
    this.clients.forEach(({ ws }) => {
      if (ws.readyState === WebSocket.OPEN) ws.send(msg)
    })
  }

  /** Enviar evento a todos EXCEPTO el origen */
  broadcastToOthers(exceptUserId: string, event: WsEvent): void {
    const msg = JSON.stringify(event)
    this.clients.forEach(({ ws, userId }) => {
      if (userId !== exceptUserId && ws.readyState === WebSocket.OPEN) ws.send(msg)
    })
  }

  /** Enviar evento a un usuario específico */
  sendToUser(userId: string, event: WsEvent): void {
    const client = this.clients.get(userId)
    if (client && client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(JSON.stringify(event))
    }
  }

  getOnlineIds(): string[] {
    return Array.from(this.clients.keys())
  }
}

export const wsManager = new WebSocketManager()
