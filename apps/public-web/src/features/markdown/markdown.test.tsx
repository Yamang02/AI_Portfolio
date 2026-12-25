import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { extractHeadings, Markdown } from './index';

describe('public Markdown', () => {
  it('extracts stable unique headings', () => {
    expect(extractHeadings('## Hello\n\n## Hello\n\nPlain')).toEqual([
      { id: 'hello', label: 'Hello', level: 1 }, { id: 'hello-1', label: 'Hello', level: 1 },
    ]);
  });

  it('uses the same heading IDs inside collapsible content', () => {
    const source = ':::details[More]\n\n## Inside\n\n:::';
    const headings = extractHeadings(source);
    const html = renderToStaticMarkup(<Markdown>{source}</Markdown>);
    expect(headings).toEqual([{ id: 'inside', label: 'Inside', level: 1 }]);
    expect(html).toContain('id="inside"');
  });

  it('blocks raw HTML and unsafe links', () => {
    const html = renderToStaticMarkup(<Markdown>{
      '<script>alert(1)</script>\n\n<img src=x onerror=alert(1)>\n\n[bad](javascript:alert(1))\n\n<div>hidden</div>'
    }</Markdown>);
    expect(html).not.toMatch(/<script|<img|onerror|javascript:|<div>hidden/i);
  });

  it('renders GFM task lists, strikethrough, autolinks and footnotes', () => {
    const source = '- [x] done\n\n~~old~~\n\nhttps://example.com\n\nFootnote[^1]\n\n[^1]: note';
    const html = renderToStaticMarkup(<Markdown>{source}</Markdown>);
    expect(html).toContain('type="checkbox"');
    expect(html).toContain('<del>old</del>');
    expect(html).toContain('href="https://example.com"');
    expect(html).toContain('data-footnote-ref');
  });

  it('renders GFM, alerts, collapsible content and Mermaid fallback safely', () => {
    const html = renderToStaticMarkup(<Markdown>{
      '| A | B |\n| - | - |\n| x | y |\n\n> [!NOTE]\n> Text\n\n:::details[More]\nHello\n:::\n\n```mermaid\ngraph LR\nA-->B\n```'
    }</Markdown>);
    expect(html).toContain('<table>');
    expect(html).toContain('<aside');
    expect(html).toContain('<details>');
    expect(html).toContain('<summary>More</summary>');
    expect(html).toContain('graph LR');
  });

  it('accepts only the restricted details compatibility form', () => {
    const safe = renderToStaticMarkup(<Markdown>{'<details><summary>자세히</summary>내용</details>'}</Markdown>);
    const unsafe = renderToStaticMarkup(<Markdown>{'<details open onclick="alert(1)"><summary>제목</summary>내용</details>'}</Markdown>);
    expect(safe).toContain('<summary>자세히</summary>');
    expect(unsafe).not.toContain('<details');
    expect(unsafe).not.toContain('onclick');
  });
  it('shows one Enter as a line break and keeps blank lines as paragraphs', () => {
    const html = renderToStaticMarkup(<Markdown>{'첫 줄\n둘째 줄 **굵게\n이어서**\n\n새 문단'}</Markdown>);
    expect(html).toMatch(/첫 줄<br\/>\s*둘째 줄/);
    expect(html).toMatch(/굵게<br\/>\s*이어서/);
    expect(html.match(/<p>/g)).toHaveLength(2);
  });

  it('renders video/audio embeds as players and gif as an image', () => {
    const cloud = 'https://res.cloudinary.com/portfolio-cloud';
    const video = renderToStaticMarkup(<Markdown>{`![데모](${cloud}/video/upload/v1/clip.mp4)`}</Markdown>);
    expect(video).toContain('<video');
    expect(video).toContain('controls=""');
    expect(video).toContain(`poster="${cloud}/video/upload/v1/clip.jpg"`);
    expect(video).toContain('aria-label="데모"');
    const audio = renderToStaticMarkup(<Markdown>{'![녹음](https://example.org/talk.mp3)'}</Markdown>);
    expect(audio).toContain('<audio');
    expect(audio).toContain('controls=""');
    const gif = renderToStaticMarkup(<Markdown>{`![움직이는 그림](${cloud}/image/upload/v1/anim.gif)`}</Markdown>);
    expect(gif).toContain('<img');
    expect(gif).not.toContain('<video');
  });

  it('collects ## to #### headings with relative levels for the table of contents', () => {
    expect(extractHeadings('# 하나\n\n## 둘\n\n### 셋\n\n#### 넷\n\n##### 다섯')
      .map(({ label, level }) => [label, level])).toEqual([['둘', 1], ['셋', 2], ['넷', 3]]);
    expect(extractHeadings('### 셋\n\n#### 넷', '', 2).map((item) => item.level)).toEqual([2, 3]);
  });
});
