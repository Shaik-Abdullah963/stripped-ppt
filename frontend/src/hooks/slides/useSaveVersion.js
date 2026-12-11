import { useState } from 'react';
import axios from 'axios';

/** Saves slide text as a new version. The API never overwrites an old one. */
export function useSaveVersion() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const saveVersion = async (slideId, content, { slide_order = 0, layout_type = 'standard' } = {}) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await axios.post(`/slides/${slideId}/versions`, {
        markdown_content: content,
        slide_order,
        layout_type
      });
      return data;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  };

  return { saveVersion, loading, error };
}
