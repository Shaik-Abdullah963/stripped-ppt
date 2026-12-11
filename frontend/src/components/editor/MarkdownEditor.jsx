import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useSaveVersion } from '../../hooks/slides/useSaveVersion';
import MarkdownView from '../markdown/MarkdownView';
import Button from '../ui/button/Button';
import './MarkdownEditor.css';

/** Markdown on the left, live preview on the right. Each save creates a new version of the slide. */
export default function MarkdownEditor({ slideId, slideOrder = 0, initialContent = '', onSave, onCancel }) {
  const [text, setText] = useState(initialContent);
  const { saveVersion, loading, error } = useSaveVersion();

  const handleSave = async () => {
    try {
      onSave(await saveVersion(slideId, text, { slide_order: slideOrder }));
    } catch {
      // useSaveVersion exposes the error, which is shown above the editor; the text is kept
    }
  };

  return (
    <div className="md-editor">
      {error && <div className="md-editor__error" role="alert">Could not save: {error.message}</div>}

      <div className="md-editor__panes">
        <textarea
          className="md-editor__input"
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Write your markdown here…"
          aria-label="Markdown source"
          autoFocus
        />
        <div className="md-editor__preview">
          <MarkdownView>{text}</MarkdownView>
        </div>
      </div>

      <div className="md-editor__actions">
        <Button size="sm" variant="secondary" onClick={onCancel}>Cancel</Button>
        <Button size="sm" onClick={handleSave} disabled={loading}>{loading ? 'Saving…' : 'Save'}</Button>
      </div>
    </div>
  );
}

MarkdownEditor.propTypes = {
  slideId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  slideOrder: PropTypes.number,
  initialContent: PropTypes.string,
  onSave: PropTypes.func,
  onCancel: PropTypes.func,
};
