import { TableOfContents } from './Panels';
import { hasInfoContent, InfoGroups, type InfoGroupItem } from './InfoGroups';
import styles from './info-groups.module.css';

export function DetailInfoPanel({ groups, tocItems }: Readonly<{
  groups: readonly InfoGroupItem[];
  tocItems: readonly Readonly<{ id: string; label: string; level?: number }>[];
}>) {
  const hasGroups = groups.some(({ content }) => hasInfoContent(content));
  const hasToc = tocItems.length >= 3;
  if (!hasGroups && !hasToc) return null;
  // Metadata left, toc right (2026-12-25 user decision): the layout grid
  // places the slots in the left/right rails (both sticky) at wide widths,
  // stacks metadata under the title below 1024, and the toc opens from its
  // fixed-bar button below 1360.
  return <div>
    {hasGroups && <div data-slot="info"><InfoGroups groups={groups} /></div>}
    {hasToc && <div data-slot="toc"><div className={styles.tocGroup}><h2>목차</h2><TableOfContents items={tocItems} /></div></div>}
  </div>;
}
