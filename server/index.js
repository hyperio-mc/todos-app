import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import { logger } from 'hono/logger'
import { cors } from 'hono/cors'
import todosRoutes from './routes.js'

const app = new Hono()
const PORT = process.env.PORT || 3000
const isDev = process.env.NODE_ENV !== 'production'

// Middleware
app.use('*', logger())
app.use('/api/*', cors())

// API routes
app.route('/api/todos', todosRoutes)

// Serve static frontend in production
if (!isDev) {
  app.use('/*', serveStatic({ root: './dist' }))
  // SPA fallback - serve index.html for all non-API routes
  app.get('/*', serveStatic({ path: './dist/index.html' }))
}

serve({
  fetch: app.fetch,
  port: Number(PORT),
}, (info) => {
  console.log(`Server running at http://localhost:${info.port}`)
  if (!isDev) {
    console.log(`Frontend served from dist/`)
  }
})
