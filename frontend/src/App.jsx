import React, { useState } from 'react'
import PresentationList from './components/presentation/PresentationList'
import SlideDeck from './components/slidedeck/SlideDeck'
import './App.css'

export default function App() {
  const [selected, setSelected] = useState(null)

  // Close the open deck if it is the one that was just deleted
  const handleDeleted = id => setSelected(current => (current === id ? null : current))

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>My Slide Decks</h1>
      </header>

      <main className="app-main">
        <aside className="sidebar">
          <PresentationList onSelect={setSelected} onDelete={handleDeleted} selectedId={selected} />
        </aside>

        <section className="content">
          {selected !== null ? (
            // The key gives every presentation its own fresh SlideDeck state
            <SlideDeck key={selected} presentationId={selected} />
          ) : (
            <div className="empty-state">Pick a deck to get started</div>
          )}
        </section>
      </main>
    </div>
  )
}
