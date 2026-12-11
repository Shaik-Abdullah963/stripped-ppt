import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

// The API calls the text `markdown_content`; components read it as `content`. New slides have no version yet.
const normalizeSlide = slide => ({
  ...slide,
  latestVersion: slide.latestVersion
    ? { ...slide.latestVersion, content: slide.latestVersion.markdown_content ?? '' }
    : { id: null, content: '' }
});

export function useSlides(presentationId) {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /** Loads the slides again and returns them. */
  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.get(`/presentations/${presentationId}/slides`);
      const normalized = data.map(normalizeSlide);
      setSlides(normalized);
      return normalized;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, [presentationId]);

  useEffect(() => {
    if (presentationId) refresh().catch(() => {}); // the error is already in state
  }, [presentationId, refresh]);

  return { slides, loading, error, refresh };
}
