import { isValidElement, type ReactNode } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';
import { markdownPlugin } from './model';
import { CodeBlock } from './CodeBlock';
import { MarkdownMedia } from './Media';
import styles from './markdown.module.css';

export { extractHeadings } from './model';

export function Markdown({ children, headingPrefix = '' }: Readonly<{ children: string; headingPrefix?: string }>) {
  return <div className={styles.markdown}>
    <ReactMarkdown skipHtml remarkPlugins={[remarkGfm,
      remarkDirective,
      [markdownPlugin,
      { prefix: headingPrefix }]]} components={{
      pre({ children: content }) {
        if (!isValidElement<{ className?: string; children?: ReactNode }>(content)) return <pre>{content}</pre>;
        const language = content.props.className?.replace(/^language-/, '');
        return <CodeBlock language={language} code={String(content.props.children ?? '').replace(/\n$/, '')} />;
      },
      img({ src, alt }) { return typeof src === 'string' ? <MarkdownMedia src={src} alt={alt ?? ''} /> : null; },
      details({ children: content, ...props }) {
        const summary = (props as { 'data-summary'?: string })['data-summary'] || '자세히';
        return <details><summary>{summary}</summary>{content}</details>;
      },
      aside({ children: content, ...props }) {
        const label = (props as { 'data-callout'?: string })['data-callout'];
        return <aside className={styles.callout}><strong>{label}</strong>{content}</aside>;
      },
    }}>{children}</ReactMarkdown>
  </div>;
}
