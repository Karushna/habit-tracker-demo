import { useState, useEffect } from 'react'
import './App.css'

const TODAY = new Date().toISOString().slice(0, 10)

function loadHabits() {
  try {
    return JSON.parse(localStorage.getItem('habits')) || []
  } catch {
    return []
  }
}

function saveHabits(habits) {
  localStorage.setItem('habits', JSON.stringify(habits))
}

function getStreak(completions) {
  let streak = 0
  const d = new Date()
  while (true) {
    const key = d.toISOString().slice(0, 10)
    if (completions.includes(key)) {
      streak++
      d.setDate(d.getDate() - 1)
    } else {
      break
    }
  }
  return streak
}

export default function App() {
  const [habits, setHabits] = useState(loadHabits)
  const [input, setInput] = useState('')

  useEffect(() => saveHabits(habits), [habits])

  function addHabit() {
    const name = input.trim()
    if (!name) return
    setHabits(prev => [...prev, { id: Date.now(), name, completions: [] }])
    setInput('')
  }

  function toggleToday(id) {
    setHabits(prev =>
      prev.map(h => {
        if (h.id !== id) return h
        const done = h.completions.includes(TODAY)
        return {
          ...h,
          completions: done
            ? h.completions.filter(d => d !== TODAY)
            : [...h.completions, TODAY],
        }
      })
    )
  }

  function deleteHabit(id) {
    setHabits(prev => prev.filter(h => h.id !== id))
  }

  const doneCount = habits.filter(h => h.completions.includes(TODAY)).length

  return (
    <div className="app">
      <h1>Habit Tracker</h1>
      <p className="date">
        {new Date().toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric',
        })}
      </p>

      <div className="add-row">
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && addHabit()}
          placeholder="Add a new habit…"
        />
        <button onClick={addHabit}>Add</button>
      </div>

      {habits.length === 0 ? (
        <p className="empty">No habits yet. Add one above!</p>
      ) : (
        <ul className="habit-list">
          {habits.map(h => {
            const done = h.completions.includes(TODAY)
            const streak = getStreak(h.completions)
            return (
              <li key={h.id} className={`habit-item ${done ? 'done' : ''}`}>
                <button className="check-btn" onClick={() => toggleToday(h.id)}>
                  {done ? '✓' : '○'}
                </button>
                <span className="habit-name">{h.name}</span>
                <span className="streak">
                  {streak > 0 ? `🔥 ${streak}d` : ''}
                </span>
                <button className="del-btn" onClick={() => deleteHabit(h.id)}>✕</button>
              </li>
            )
          })}
        </ul>
      )}

      {habits.length > 0 && (
        <p className="summary">
          {doneCount} / {habits.length} done today
        </p>
      )}
    </div>
  )
}
