import { Hono } from 'hono'
import db from './db.js'

const todos = new Hono()

// GET /api/todos - list all todos
todos.get('/', (c) => {
  const rows = db.prepare('SELECT * FROM todos ORDER BY created_at DESC').all()
  // Convert SQLite integer to boolean
  const result = rows.map(row => ({ ...row, completed: row.completed === 1 }))
  return c.json(result)
})

// POST /api/todos - create a todo
todos.post('/', async (c) => {
  const body = await c.req.json()
  const title = body?.title?.trim()
  if (!title) {
    return c.json({ error: 'Title is required' }, 400)
  }
  const stmt = db.prepare('INSERT INTO todos (title) VALUES (?)')
  const info = stmt.run(title)
  const todo = db.prepare('SELECT * FROM todos WHERE id = ?').get(info.lastInsertRowid)
  return c.json({ ...todo, completed: todo.completed === 1 }, 201)
})

// PATCH /api/todos/:id - update a todo
todos.patch('/:id', async (c) => {
  const id = Number(c.req.param('id'))
  const body = await c.req.json()

  const existing = db.prepare('SELECT * FROM todos WHERE id = ?').get(id)
  if (!existing) {
    return c.json({ error: 'Todo not found' }, 404)
  }

  const title = body.title !== undefined ? String(body.title).trim() : existing.title
  const completed = body.completed !== undefined ? (body.completed ? 1 : 0) : existing.completed

  if (!title) {
    return c.json({ error: 'Title cannot be empty' }, 400)
  }

  db.prepare('UPDATE todos SET title = ?, completed = ? WHERE id = ?').run(title, completed, id)
  const updated = db.prepare('SELECT * FROM todos WHERE id = ?').get(id)
  return c.json({ ...updated, completed: updated.completed === 1 })
})

// DELETE /api/todos/completed - delete all completed todos
todos.delete('/completed', (c) => {
  db.prepare('DELETE FROM todos WHERE completed = 1').run()
  return c.json({ ok: true })
})

// DELETE /api/todos/:id - delete a single todo
todos.delete('/:id', (c) => {
  const id = Number(c.req.param('id'))
  const existing = db.prepare('SELECT * FROM todos WHERE id = ?').get(id)
  if (!existing) {
    return c.json({ error: 'Todo not found' }, 404)
  }
  db.prepare('DELETE FROM todos WHERE id = ?').run(id)
  return c.json({ ok: true })
})

export default todos
