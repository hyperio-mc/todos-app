import { useState, useEffect, useCallback } from 'react'
import type { Todo, Filter } from './types'
import { fetchTodos, createTodo, updateTodo, deleteTodo, clearCompleted } from './api'
import TodoItem from './components/TodoItem'
import FilterBar from './components/FilterBar'
import AddTodo from './components/AddTodo'

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [filter, setFilter] = useState<Filter>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadTodos = useCallback(async () => {
    try {
      setError(null)
      const data = await fetchTodos()
      setTodos(data)
    } catch (e) {
      setError('Failed to load todos. Make sure the server is running.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTodos()
  }, [loadTodos])

  const handleAdd = async (title: string) => {
    try {
      const todo = await createTodo(title)
      setTodos(prev => [todo, ...prev])
    } catch {
      setError('Failed to create todo.')
    }
  }

  const handleToggle = async (id: number, completed: boolean) => {
    try {
      const updated = await updateTodo(id, { completed })
      setTodos(prev => prev.map(t => t.id === id ? updated : t))
    } catch {
      setError('Failed to update todo.')
    }
  }

  const handleEdit = async (id: number, title: string) => {
    try {
      const updated = await updateTodo(id, { title })
      setTodos(prev => prev.map(t => t.id === id ? updated : t))
    } catch {
      setError('Failed to update todo.')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteTodo(id)
      setTodos(prev => prev.filter(t => t.id !== id))
    } catch {
      setError('Failed to delete todo.')
    }
  }

  const handleClearCompleted = async () => {
    try {
      await clearCompleted()
      setTodos(prev => prev.filter(t => !t.completed))
    } catch {
      setError('Failed to clear completed todos.')
    }
  }

  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed
    if (filter === 'completed') return todo.completed
    return true
  })

  const activeCount = todos.filter(t => !t.completed).length
  const completedCount = todos.filter(t => t.completed).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50">
      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-violet-700 mb-1">todos</h1>
          <p className="text-gray-400 text-sm">Stay organized, stay focused</p>
        </div>

        {/* Error banner */}
        {error && (
          <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600 ml-4 font-medium">✕</button>
          </div>
        )}

        {/* Main card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-violet-100 overflow-hidden border border-violet-100">
          {/* Add todo input */}
          <AddTodo onAdd={handleAdd} />

          {/* Todo list */}
          {loading ? (
            <div className="py-16 text-center text-gray-400">
              <div className="inline-block w-6 h-6 border-2 border-violet-300 border-t-violet-600 rounded-full animate-spin mb-3"></div>
              <p className="text-sm">Loading todos...</p>
            </div>
          ) : filteredTodos.length === 0 ? (
            <div className="py-16 text-center text-gray-400">
              <div className="text-4xl mb-3">
                {filter === 'completed' ? '🎉' : filter === 'active' ? '✨' : '📝'}
              </div>
              <p className="text-sm font-medium">
                {filter === 'completed'
                  ? 'No completed todos yet'
                  : filter === 'active'
                  ? 'No active todos — all done!'
                  : 'No todos yet. Add one above!'}
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-gray-100">
              {filteredTodos.map(todo => (
                <TodoItem
                  key={todo.id}
                  todo={todo}
                  onToggle={handleToggle}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </ul>
          )}

          {/* Footer */}
          {todos.length > 0 && (
            <div className="px-5 py-3 bg-gray-50 border-t border-gray-100 flex items-center justify-between text-sm text-gray-500">
              <span className="font-medium">
                {activeCount} item{activeCount !== 1 ? 's' : ''} left
              </span>
              <FilterBar filter={filter} onChange={setFilter} />
              {completedCount > 0 && (
                <button
                  onClick={handleClearCompleted}
                  className="text-gray-400 hover:text-red-500 transition-colors"
                >
                  Clear completed
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
