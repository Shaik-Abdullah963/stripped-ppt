import React from 'react';
import axios from 'axios';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import SlideDeck from './SlideDeck';

jest.mock('../markdown/MarkdownView', () => ({
  __esModule: true,
  default: ({ children }) => <div data-testid="markdown">{children}</div>
}));

// A tiny in-memory API, so these tests cover the real components and hooks together
let versions, slideIds;
const save = (slideId, text) => {
  const list = (versions[slideId] ??= []);
  list.push({ id: slideId * 100 + list.length, version_number: list.length + 1, markdown_content: text,
    layout_type: 'standard', createdAt: '2025-06-17T12:00:00Z' });
  return list.at(-1);
};

beforeEach(() => {
  versions = {};
  slideIds = [1, 2];
  save(1, 'old text');
  save(1, 'slide one');
  save(2, 'slide two');
  axios.get.mockImplementation(async url => {
    const history = url.match(/^\/slides\/(\d+)\/versions$/);
    if (history) return { data: versions[history[1]] ?? [] };
    return { data: slideIds.map(id => ({ id, latestVersion: versions[id]?.at(-1) ?? null })) };
  });
  axios.post.mockImplementation(async (url, body) => {
    const slide = url.match(/^\/slides\/(\d+)\/versions$/);
    if (slide) return { data: save(Number(slide[1]), body.markdown_content) };
    slideIds.push(3);
    return { data: { id: 3 } };
  });
  axios.delete.mockImplementation(async url => {
    slideIds = slideIds.filter(id => !url.endsWith(`/${id}`));
    return {};
  });
  window.confirm = jest.fn(() => true);
});

const click = name => fireEvent.click(screen.getByRole('button', { name }));

test('moves between slides and updates the progress bar', async () => {
  render(<SlideDeck presentationId={1} />);
  expect(await screen.findByText('slide one')).toBeInTheDocument();
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50');

  click('Next');
  expect(screen.getByText('slide two')).toBeInTheDocument();
  expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '100');
  expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
});

test('saves an edit as a new version', async () => {
  render(<SlideDeck presentationId={1} />);
  await screen.findByText('slide one');
  click('Edit');
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'edited' } });
  click('Save');

  await waitFor(() => expect(screen.getByRole('button', { name: 'History' })).toBeEnabled());
  expect(screen.getByTestId('markdown')).toHaveTextContent('edited');
  expect(versions[1]).toHaveLength(3);
});

test('keeps the text and shows an error when a save fails', async () => {
  render(<SlideDeck presentationId={1} />);
  await screen.findByText('slide one');
  click('Edit');
  fireEvent.change(screen.getByRole('textbox'), { target: { value: 'unsaved' } });
  axios.post.mockRejectedValueOnce(new Error('offline'));
  click('Save');

  expect(await screen.findByRole('alert')).toHaveTextContent('offline');
  expect(screen.getByRole('textbox')).toHaveValue('unsaved');
});

test('restores an old version by saving it as the newest one', async () => {
  render(<SlideDeck presentationId={1} />);
  await screen.findByText('slide one');
  click('History');
  fireEvent.click(await screen.findByRole('button', { name: /^Version 1/ }));
  click('Restore this version');

  await waitFor(() => expect(screen.getByRole('button', { name: 'History' })).toBeEnabled());
  expect(screen.getByTestId('markdown')).toHaveTextContent('old text');
  expect(versions[1].map(v => v.markdown_content)).toEqual(['old text', 'slide one', 'old text']);
});

test('opens the editor on a newly added slide', async () => {
  render(<SlideDeck presentationId={1} />);
  await screen.findByText('slide one');
  click('+ Add Slide');
  expect(await screen.findByRole('textbox')).toHaveValue('');
  expect(screen.getByText('3 / 3')).toBeInTheDocument();
});

test('deletes the last slide and shows the one before it', async () => {
  render(<SlideDeck presentationId={1} />);
  await screen.findByText('slide one');
  click('Next');
  click('Delete Slide');
  expect(await screen.findByText('1 / 1')).toBeInTheDocument();
  expect(screen.getByText('slide one')).toBeInTheDocument();
});

test('blocks actions that would discard unsaved text', async () => {
  render(<SlideDeck presentationId={1} />);
  await screen.findByText('slide one');
  click('Edit');
  ['Next', '+ Add Slide', 'Delete Slide'].forEach(name =>
    expect(screen.getByRole('button', { name })).toBeDisabled());
});
