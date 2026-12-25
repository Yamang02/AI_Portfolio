import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkDirective from 'remark-directive';

type Node = {
  type: string;
  value?: string;
  depth?: number;
  name?: string;
  label?: string;
  children?: Node[];
  data?: { hName?: string; hProperties?: Record<string, string>; directiveLabel?: boolean };
};

function nodeText(node: Node): string {
  return node.value ?? node.children?.map(nodeText).join('') ?? '';
}

function slug(text: string): string {
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').trim().replace(/\s+/g, '-') || 'section';
}

export function markdownPlugin(options?: { prefix?: string }) {
  return (tree: Node) => {
    const used = new Map<string, number>();
    const visit = (node: Node) => {
      if (node.children) {
        node.children = node.children.map((child) => {
          if (child.type !== 'html' || !child.value) return child;
          const match = child.value.match(/^\s*<details>\s*<summary>([^<>]*)<\/summary>([\s\S]*?)<\/details>\s*$/i);
          if (!match) return child;
          const body = unified().use(remarkParse).use(remarkGfm).parse(match[2] ?? '') as Node;
          return {
            type: 'containerDirective', name: 'details',
            children: [
              { type: 'paragraph', data: { directiveLabel: true }, children: [{ type: 'text', value: match[1] }] },
              ...(body.children ?? []),
            ],
          };
        });
      }
      if (['paragraph', 'emphasis', 'strong', 'delete', 'link'].includes(node.type) && node.children) {
        node.children = node.children.flatMap((child) => child.type === 'text' && child.value?.includes('\n')
          ? child.value.split(/\r?\n/).flatMap((part, index) => index
            ? [{ type: 'break' } as Node, ...(part ? [{ type: 'text', value: part }] : [])]
            : (part ? [{ type: 'text', value: part }] : []))
          : [child]);
      }
      if (node.type === 'heading') {
        const base = slug(nodeText(node));
        const count = used.get(base) ?? 0;
        used.set(base, count + 1);
        const id = count ? `${base}-${count}` : base;
        node.data = { ...node.data, hProperties: { ...node.data?.hProperties, id: `${options?.prefix ?? ''}${id}` } };
      }
      if (node.type === 'containerDirective' && node.name === 'details') {
        const label = node.children?.[0];
        const summary = label?.data?.directiveLabel ? nodeText(label) : '자세히';
        if (label?.data?.directiveLabel) node.children = node.children?.slice(1);
        node.data = { hName: 'details', hProperties: { 'data-summary': summary } };
      }
      if (node.type === 'blockquote') {
        const first = node.children?.[0]?.children?.[0];
        const match = first?.value?.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/i);
        if (first && match) {
          first.value = first.value?.slice(match[0].length);
          node.data = { hName: 'aside', hProperties: { 'data-callout': match[1]?.toUpperCase() ?? 'NOTE' } };
        }
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}

export type HeadingItem = Readonly<{ id: string; label: string; level: number }>;

/** Headings h2-h4 with relative levels: the shallowest depth present maps to
 * baseLevel (1 for top-level body headings, 2 when nested under a section). */
export function extractHeadings(markdown: string, prefix = '', baseLevel = 1): readonly HeadingItem[] {
  const tree = unified().use(remarkParse).use(remarkGfm).use(remarkDirective).parse(markdown) as Node;
  markdownPlugin({ prefix })(tree);
  const found: { id: string; label: string; depth: number }[] = [];
  const visit = (node: Node) => {
    const depth = node.depth ?? 0;
    if (node.type === 'heading' && depth >= 2 && depth <= 4 && node.data?.hProperties?.id) {
      found.push({ id: node.data.hProperties.id, label: nodeText(node), depth });
    }
    node.children?.forEach(visit);
  };
  visit(tree);
  const minDepth = found.length ? Math.min(...found.map(({ depth }) => depth)) : 2;
  return found.map(({ id, label, depth }) => ({ id, label, level: baseLevel + depth - minDepth }));
}
