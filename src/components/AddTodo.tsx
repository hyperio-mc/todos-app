import { useState, type FormEvent } from 'react'

interface Props {
  onAdd: (title: string) => void
}

export default function AddTodo({ onAdd }: Props) {
  const [value, setValue] = useState('')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    const trimmed = value.trim()
    if (!trimmed) return
    onAdd(trimmed)
    setValue('')
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
      <div className="w-5 h-5 rounded-full border-2 border-gray-200 flex-shrink-0" />
      <input
        type="text"
        value={value}
        onChange={e => setValue(e.target.value)}
        placeholder="What needs to be done?"
        className="flex-1 text-gray-800 placeholder-gray-300 bg-transparent outline-none text-base"
        autoFocus
      />
      {value.trim() && (
        <button
          type="submit"
          className="text-xs font-semibold text-white bg-violet-600 hover:bg-violet-700 px-3 py-1.5 rounded-lg transition-colors"
        >
          Add
        </button>
      )}
    </form>
  )
}
