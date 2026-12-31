import { networkInterfaces } from 'node:os'
import { randomInt, randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { RequestListener } from 'node:http'
import { extname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { WebSocketServer, WebSocket } from 'ws'
import { Room } from './room.ts'
import type { Packet } from './room.ts'

const dist = fileURLToPath(new URL('../dist/',import.meta.url))
const types:Record<string,string> = {
  '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.woff2':'font/woff2', '.woff':'font/woff', '.svg':'image/svg+xml', '.png':'image/png',
  '.jpg':'image/jpeg', '.webp':'image/webp', '.ico':'image/x-icon', '.mp3':'audio/mpeg',
  '.wav':'audio/wav', '.ogg':'audio/ogg', '.json':'application/json',
}
const assets:RequestListener = async (req,res) => {
  try {
    const path = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname)
    const filename = resolve(dist,path === '/' ? 'index.html' : '.'+path)
    if (!filename.startsWith(dist) || !types[extname(filename)]) throw new Error()
    const body = await readFile(filename)
    res.writeHead(200,{ 'Content-Type':types[extname(filename)] }).end(body)
  } catch {
    res.writeHead(404).end('Not found')
  }
}

const production = process.argv.includes('--prod')
const app = production ? assets : (await (await import('vite')).createServer({
  server: { middlewareMode:true, hmr:false },
})).middlewares
const server = createServer(app)
const sockets = new WebSocketServer({server,path:'/play',maxPayload:2048})
const rooms = new Map<string, Room>()
const clients = new Map<string, WebSocket>()

function makeCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ'
  let code = ''
  do {
    code = Array.from({length:4},() => alphabet[randomInt(alphabet.length)]).join('')
  } while (rooms.has(code))
  return code
}

const awaitingPong = new Set<WebSocket>()
sockets.on('connection', (socket,request) => {
  const local=['127.0.0.1','::1','::ffff:127.0.0.1'].includes(request.socket.remoteAddress??'')
  const id = randomUUID()
  let room:Room|undefined
  const error = (message:string) => socket.send(JSON.stringify({type:'error',message}))
  socket.on('pong', () => awaitingPong.delete(socket))
  socket.on('error', () => socket.terminate())
  socket.on('close', () => {
    awaitingPong.delete(socket)
    clients.delete(id)
    if (!room) return
    room.leave(id)
    if (room.state.players.length === 0) rooms.delete(room.state.code)
  })
  socket.on('message', (data,binary) => {
    if (binary) return
    let msg:Packet
    try { msg = JSON.parse(data.toString()) } catch { return }
    if (!msg || typeof msg.type !== 'string') return
    if (room) {
      const failure = room.action(id,msg)
      if (failure) error(failure)
      return
    }
    let target:Room|undefined
    if (msg.type === 'create' || msg.type === 'solo') {
      target = new Room(makeCode(),msg.type === 'solo',msg.mode==='practice'?'practice':'challenge')
      if(local&&(msg.practice===1||msg.practice===2||msg.practice===3))target.state.practice=msg.practice
    } else if (msg.type === 'join' && typeof msg.code === 'string') {
      target = rooms.get(msg.code.trim().toUpperCase())
    }
    if (!target) return error('Room not found. Check the four-letter code.')
    const failure = target.join(id,msg.name)
    if (failure) return error(failure)
    room = target
    clients.set(id,socket)
    rooms.set(room.state.code,room)
    socket.send(JSON.stringify({type:'welcome',id}))
  })
})

// Identify disconnected peers even when their device loses its connection without closing.
setInterval(() => {
  for (const socket of sockets.clients) {
    if (awaitingPong.has(socket)) socket.terminate()
    else if (socket.readyState === WebSocket.OPEN) {
      awaitingPong.add(socket)
      socket.ping()
    }
  }
},15000).unref()

let last = performance.now()
setInterval(() => {
  const now = performance.now()
  const dt = Math.min((now - last)/1000,.25)
  last = now
  for (const room of rooms.values()) {
    room.tick(dt)
    const snapshot = JSON.stringify({type:'state',state:room.state})
    for (const p of room.state.players) {
      const socket = clients.get(p.id)
      if (socket?.readyState === WebSocket.OPEN && socket.bufferedAmount < 65536) socket.send(snapshot)
    }
  }
},50)

const port = Number(process.env.PORT ?? 5173)
const host=process.env.HOST || (production?'0.0.0.0':'127.0.0.1')
server.listen(port,host,()=>{
  console.log('Sapne Ke Andar is running at http://localhost:'+port)
  if(host==='0.0.0.0'){
    for(const item of Object.values(networkInterfaces()).flat()){
      if(item?.family==='IPv4'&&!item.internal)console.log('LAN  http://'+item.address+':'+port)
    }
  }
})
