import axios from 'axios';
import { act, renderHook } from '@testing-library/react';
import { useCreateSlide } from '../useCreateSlide';
import { useDeleteSlide } from '../useDeleteSlide';
import { useSaveVersion } from '../useSaveVersion';

beforeEach(() => jest.resetAllMocks());

test('useCreateSlide posts to the presentation', async () => {
  axios.post.mockResolvedValue({ data: { id: 7 } });
  expect(await useCreateSlide().create({ presentationId: 3 })).toEqual({ id: 7 });
  expect(axios.post).toHaveBeenCalledWith('/presentations/3/slides', {});
});

test('useDeleteSlide deletes through the presentation', async () => {
  axios.delete.mockResolvedValue({});
  await useDeleteSlide().remove(7, 3);
  expect(axios.delete).toHaveBeenCalledWith('/presentations/3/slides/7');
});

test('useSaveVersion posts the text as a new version', async () => {
  axios.post.mockResolvedValue({ data: { id: 1, version_number: 2 } });
  const { result } = renderHook(() => useSaveVersion());
  await act(() => result.current.saveVersion(7, '# Hi', { slide_order: 4 }));
  expect(axios.post).toHaveBeenCalledWith('/slides/7/versions', {
    markdown_content: '# Hi', slide_order: 4, layout_type: 'standard'
  });
  expect(result.current.loading).toBe(false);
});

test('useSaveVersion exposes a failed save', async () => {
  const failure = new Error('offline');
  axios.post.mockRejectedValue(failure);
  const { result } = renderHook(() => useSaveVersion());
  await act(() => expect(result.current.saveVersion(7, 'x')).rejects.toBe(failure));
  expect(result.current.error).toBe(failure);
});
