import React, { useState } from 'react'
import PropTypes from 'prop-types'
import { useHotkeys } from 'react-hotkeys-hook'
import { useSlides } from '../../hooks/slides/useSlides'
import { useCreateSlide } from '../../hooks/slides/useCreateSlide'
import { useDeleteSlide } from '../../hooks/slides/useDeleteSlide'
import MarkdownEditor from '../editor/MarkdownEditor'
import MarkdownView from '../markdown/MarkdownView'
import VersionHistory from '../history/VersionHistory'
import IconButton from '../ui/iconbutton/IconButton'
import ProgressBar from '../ui/progressbar/ProgressBar'
import Typography from '../ui/typography/Typography'
import Button from '../ui/button/Button'
import styles from './SlideDeck.module.css'

/**
 * Shows one presentation a slide at a time.
 * `mode` decides what fills the content area: the slide ('view'), the editor ('edit') or its versions ('history').
 * The server is the source of truth: after every change the slides are loaded again.
 */
export default function SlideDeck({ presentationId }) {
  const { slides, loading, error, refresh } = useSlides(presentationId)
  const { create } = useCreateSlide()
  const { remove } = useDeleteSlide()
  const [currentIndex, setCurrentIndex] = useState(0)
  const [mode, setMode] = useState('view')
  const [actionError, setActionError] = useState(null)

  const lastIndex = slides.length - 1
  // After a delete the index can point past the end for one render
  const index = Math.min(currentIndex, Math.max(lastIndex, 0))

  const goTo = i => {
    setCurrentIndex(Math.max(0, Math.min(i, lastIndex)))
    setMode('view')
  }
  // Arrow keys only move between slides while viewing, so they can't throw away an edit
  useHotkeys('right', () => goTo(index + 1), { enabled: mode === 'view' }, [index, lastIndex])
  useHotkeys('left', () => goTo(index - 1), { enabled: mode === 'view' }, [index, lastIndex])

  const run = async (label, action) => {
    setActionError(null)
    try {
      await action()
    } catch (err) {
      setActionError(`${label}: ${err.message}`)
    }
  }

  const handleAdd = () => run('Could not add the slide', async () => {
    await create({ presentationId })
    const updated = await refresh()
    setCurrentIndex(updated.length - 1)
    setMode('edit')
  })

  const handleDelete = () => {
    if (!window.confirm('Are you sure you want to delete this slide?')) return
    run('Could not delete the slide', async () => {
      await remove(slides[index].id, presentationId)
      await refresh()
      setCurrentIndex(Math.max(0, index - 1))
      setMode('view')
    })
  }

  // Used after both a save and a restore
  const handleSaved = () => run('Saved, but could not reload the slides', async () => {
    await refresh()
    setMode('view')
  })

  if (loading && !slides.length) return <Typography>Loading slides…</Typography>
  if (error && !slides.length) return <Typography role="alert">Error: {error.message}</Typography>

  const errorMessage = actionError && <p role="alert" className={styles['slide-deck__error']}>{actionError}</p>

  if (!slides.length) {
    return (
      <div className={styles['slide-deck']}>
        {errorMessage}
        <div className={styles['slide-deck__controls']}>
          <Typography>No slides yet.</Typography>
          <Button size="sm" onClick={handleAdd}>+ Add Slide</Button>
        </div>
      </div>
    )
  }

  const slide = slides[index]
  const content = slide.latestVersion.content
  // Moving away would discard unsaved text, so the other actions wait until the editor or history is closed
  const busy = mode !== 'view'

  return (
    <div className={styles['slide-deck']}>
      {errorMessage}
      <div className={styles['slide-deck__controls']}>
        <Button size="sm" onClick={handleAdd} disabled={busy}>+ Add Slide</Button>
        <Button size="sm" variant="secondary" onClick={() => setMode('edit')} disabled={busy}>Edit</Button>
        <Button size="sm" variant="secondary" onClick={() => setMode('history')} disabled={busy}>History</Button>
        <Button size="sm" variant="secondary" onClick={handleDelete} disabled={busy}>Delete Slide</Button>
      </div>

      <div className={styles['slide-deck__nav']}>
        <IconButton onClick={() => goTo(index - 1)} disabled={busy || index === 0} aria-label="Previous">‹</IconButton>
        <Typography>{index + 1} / {slides.length}</Typography>
        <IconButton onClick={() => goTo(index + 1)} disabled={busy || index === lastIndex} aria-label="Next">›</IconButton>
      </div>

      <div className={styles['slide-deck__content']}>
        {mode === 'edit' && (
          <MarkdownEditor
            key={slide.id}
            slideId={slide.id}
            slideOrder={index}
            initialContent={content}
            onSave={handleSaved}
            onCancel={() => setMode('view')}
          />
        )}
        {mode === 'history' && (
          <VersionHistory
            key={slide.id}
            slideId={slide.id}
            slideOrder={index}
            onRestore={handleSaved}
            onClose={() => setMode('view')}
          />
        )}
        {mode === 'view' && (content
          ? <MarkdownView>{content}</MarkdownView>
          : <Typography>This slide is empty. Choose Edit to add content.</Typography>)}
      </div>

      <div className={styles['slide-deck__progress']}>
        <ProgressBar value={(index + 1) / slides.length} />
      </div>
    </div>
  )
}

SlideDeck.propTypes = {
  presentationId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
}
