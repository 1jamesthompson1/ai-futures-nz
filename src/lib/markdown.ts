import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';

interface HastNode {
  type?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

function prefixId(value: string, prefix: string) {
  if (value === 'footnote-label') return `${prefix}-footnote-label`;
  if (value.startsWith('#user-content-')) return `#${prefix}-${value.slice(1)}`;
  if (value.startsWith('user-content-')) return `${prefix}-${value}`;
  return value;
}

function prefixFootnoteIds(node: HastNode, prefix: string) {
  if (node.properties) {
    for (const [key, value] of Object.entries(node.properties)) {
      if (typeof value === 'string') {
        node.properties[key] = prefixId(value, prefix);
      } else if (Array.isArray(value)) {
        node.properties[key] = value.map((item) =>
          typeof item === 'string' ? prefixId(item, prefix) : item,
        );
      }
    }
  }

  for (const child of node.children ?? []) {
    prefixFootnoteIds(child, prefix);
  }
}

export async function renderMarkdown(markdown: string, prefix: string): Promise<string> {
  const safePrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '-');
  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(() => (tree: unknown) => prefixFootnoteIds(tree as HastNode, safePrefix))
    .use(rehypeStringify)
    .process(markdown);

  return String(file);
}
