import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkBreaks from 'remark-breaks';
import MermaidBlock from './MermaidBlock';
import { toMarkdown } from '../utils/htmlToMarkdown';
import './MarkdownRenderer.css';

export default function MarkdownRenderer({ content, emptyText = 'Belum ada konten.', className = '', style }) {
  if (!content || !content.trim()) {
    return <div className={`markdown-body-empty ${className}`} style={style}>{emptyText}</div>;
  }

  return (
    <div className={`app-markdown-body ${className}`} style={style}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkBreaks]}
        components={{
          code({ className: codeClassName, children, ...props }) {
            const match = /language-(\w+)/.exec(codeClassName || '');
            const code = String(children).replace(/\n$/, '');
            if (match?.[1] === 'mermaid') {
              return <MermaidBlock code={code} />;
            }
            return <code className={codeClassName} {...props}>{children}</code>;
          }
        }}
      >
        {toMarkdown(content)}
      </ReactMarkdown>
    </div>
  );
}
