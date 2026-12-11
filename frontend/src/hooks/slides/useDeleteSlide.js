import axios from 'axios';

export function useDeleteSlide() {
  const remove = (slideId, presentationId) =>
    axios.delete(`/presentations/${presentationId}/slides/${slideId}`);
  return { remove };
}
