import React from 'react'
import PropTypes from 'prop-types'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import rehypeHighlight from 'rehype-highlight'
import 'highlight.js/styles/github.css'
import './MarkdownView.css'

/** Renders Markdown with tables, task lists, and highlighted code. Used by the slide, the editor, and history. */
export default function MarkdownView({ children = '' }) {
  return (
    <div className="markdown-view">
      <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
        {children}
      </ReactMarkdown>
    </div>
  )
}

MarkdownView.propTypes = {
  children: PropTypes.string,
}
