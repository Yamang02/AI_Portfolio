import { SiteIconLink } from '@/shared/ui/SiteIconLink';

/** Structural shape of a resource; entity Link values satisfy it without shared importing entities. */
export type ResourceLink = Readonly<{ label: string; url: string }>;
import { AssetMedia } from './AssetMedia';
import { mediaKindFromUrl } from './media-type';
import styles from './media.module.css';

/**
 * A 자료 (resources) list: structured asset references and external links arrive
 * as the same label/url shape. Video/audio assets play inline with their label
 * as caption; everything else (external links, images, documents) keeps the
 * link grammar of its surface — `button` in detail/panel lists, `plain` in
 * session details.
 */
export function ResourceLinks({ resources, variant = 'button' }: Readonly<{
  resources: readonly ResourceLink[];
  variant?: 'button' | 'plain';
}>) {
  return <>{resources.map((resource) => {
    const kind = mediaKindFromUrl(resource.url);
    if (kind === 'video' || kind === 'audio') {
      return <figure key={resource.url} className={styles.resourceMedia}>
        <AssetMedia url={resource.url} label={resource.label} />
        <figcaption>{resource.label}</figcaption>
      </figure>;
    }
    return variant === 'button'
      ? <SiteIconLink key={resource.url} label={resource.label} url={resource.url} variant="button" />
      : <p key={resource.url}><a href={resource.url} target="_blank" rel="noopener noreferrer">{resource.label} ↗</a></p>;
  })}</>;
}
