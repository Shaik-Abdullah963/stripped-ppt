import React from 'react';
import axios from 'axios';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import PresentationList from './PresentationList';

beforeEach(() => {
  jest.resetAllMocks();
  axios.get.mockResolvedValue({ data: [{ id: 1, title: 'Test Presentation' }] });
  window.confirm = jest.fn(() => true);
});

test('lists presentations and opens one', async () => {
  const onSelect = jest.fn();
  render(<PresentationList onSelect={onSelect} />);
  expect(await screen.findByText('Test Presentation')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Open Deck' }));
  expect(onSelect).toHaveBeenCalledWith(1);
});

test('creates a presentation and opens it', async () => {
  const onSelect = jest.fn();
  axios.post.mockResolvedValue({ data: { id: 2, title: 'New' } });
  render(<PresentationList onSelect={onSelect} />);
  await screen.findByText('Test Presentation');
  fireEvent.click(screen.getByRole('button', { name: 'New Presentation' }));
  fireEvent.change(screen.getByPlaceholderText('Presentation title'), { target: { value: 'New' } });
  fireEvent.click(screen.getByRole('button', { name: 'Create' }));
  await waitFor(() => expect(onSelect).toHaveBeenCalledWith(2));
  expect(axios.post).toHaveBeenCalledWith('/presentations', { title: 'New' });
});

test('deletes a presentation and reports it', async () => {
  const onDelete = jest.fn();
  axios.delete.mockResolvedValue({});
  render(<PresentationList onSelect={jest.fn()} onDelete={onDelete} />);
  fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(onDelete).toHaveBeenCalledWith(1));
});
