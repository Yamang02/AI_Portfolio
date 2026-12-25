import { TableOfContents } from './Panels';
import { hasInfoContent, InfoGroups, type InfoGroupItem } from './InfoGroups';
import styles from './info-groups.module.css';

export function DetailInfoPanel({ groups, tocItems }: Readonly<{
  groups: readonly InfoGroupItem[];
  tocItems: readonly Readonly<{ id: string; label: string }>[];
}>) {
  const hasGroups = groups.some(({ content }) => hasInfoContent(content));
  const hasToc = tocItems.length >= 3;
  if (!hasGroups && !hasToc) return null;
  // Info sits under the title in the 720 column; the toc goes to the right rail at 1280+ (layout grid places the slots).
  return <div>
    {hasGroups && <div data-slot="info"><InfoGroups groups={groups} /></div>}
    {hasToc && <div data-slot="toc"><div className={styles.tocGroup}><h2>목차</h2><TableOfContents items={tocItems} /></div></div>}
  </div>;
}
