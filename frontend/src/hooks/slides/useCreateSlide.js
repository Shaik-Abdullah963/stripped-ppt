import axios from 'axios'

/** Creates an empty slide in a presentation. Its text is added by saving a version. */
export function useCreateSlide() {
  const create = async ({ presentationId }) => {
    const res = await axios.post(`/presentations/${presentationId}/slides`, {})
    return res.data
  }
  return { create }
}
