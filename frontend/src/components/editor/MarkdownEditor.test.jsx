import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import MarkdownEditor from './MarkdownEditor';

jest.mock('../markdown/MarkdownView', () => ({
  __esModule: true,
  default: ({ children }) => <div data-testid="preview">{children}</div>
}));

test('previews the text while typing', () => {
  render(<MarkdownEditor slideId={1} initialContent="# Start" />);
  expect(screen.getByRole('textbox')).toHaveValue('# Start');
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '# Changed' } });
  expect(screen.getByTestId('preview')).toHaveTextContent('# Changed');
});

test('cancels without saving', () => {
  const onCancel = jest.fn();
  render(<MarkdownEditor slideId={1} onCancel={onCancel} />);
  fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
  expect(onCancel).toHaveBeenCalled();
});
