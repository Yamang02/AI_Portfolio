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
  return <div>
    <InfoGroups groups={groups} />
    {hasToc && <>
      {hasGroups && <hr className={styles.divider} />}
      <div className={styles.tocGroup}><h2>목차</h2><TableOfContents items={tocItems} /></div>
    </>}
  </div>;
}
