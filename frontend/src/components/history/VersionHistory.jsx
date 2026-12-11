import React, { useState } from 'react'
import PropTypes from 'prop-types'
import { useSlideVersions } from '../../hooks/slideversions/useSlideVersions'
import { useSaveVersion } from '../../hooks/slides/useSaveVersion'
import MarkdownView from '../markdown/MarkdownView'
import Button from '../ui/button/Button'
import Typography from '../ui/typography/Typography'
import styles from './VersionHistory.module.css'

/**
 * Lists every saved version of a slide, newest first, with a preview.
 * Restoring saves the old text as a new version, so no history is ever lost.
 */
export default function VersionHistory({ slideId, slideOrder = 0, onRestore, onClose }) {
  const { data, loading, error } = useSlideVersions(slideId)
  const { saveVersion, loading: restoring, error: restoreError } = useSaveVersion()
  const [pickedId, setPickedId] = useState(null)

  if (loading) return <Typography>Loading history…</Typography>
  if (error) return <Typography role="alert">Could not load history: {error.message}</Typography>

  const versions = [...data].sort((a, b) => b.version_number - a.version_number)
  const latest = versions[0]
  const picked = versions.find(v => v.id === pickedId) ?? latest

  const handleRestore = async () => {
    try {
      onRestore(await saveVersion(slideId, picked.markdown_content, {
        slide_order: slideOrder,
        layout_type: picked.layout_type,
      }))
    } catch {
      // useSaveVersion exposes the error, which is shown below
    }
  }

  return (
    <div className={styles.history}>
      {!latest ? (
        <Typography>No saved versions yet.</Typography>
      ) : (
        <div className={styles.panes}>
          <ul className={styles.list}>
            {versions.map(v => (
              <li key={v.id}>
                <button
                  type="button"
                  className={styles.item}
                  aria-pressed={v.id === picked.id}
                  onClick={() => setPickedId(v.id)}
                >
                  Version {v.version_number}{v === latest && ' (current)'}
                  <small>{new Date(v.createdAt).toLocaleString()}</small>
                </button>
              </li>
            ))}
          </ul>
          <div className={styles.preview}>
            <MarkdownView>{picked.markdown_content}</MarkdownView>
          </div>
        </div>
      )}

      {restoreError && <Typography role="alert">Could not restore: {restoreError.message}</Typography>}
      <div className={styles.actions}>
        <Button size="sm" variant="secondary" onClick={onClose}>Close</Button>
        {latest && (
          <Button size="sm" onClick={handleRestore} disabled={restoring || picked === latest}>
            Restore this version
          </Button>
        )}
      </div>
    </div>
  )
}

VersionHistory.propTypes = {
  slideId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  slideOrder: PropTypes.number,
  onRestore: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
}
