import {
  normalizeManagedAssetUrl,
  sanitizeManagedMarkdown,
} from '../../src/shared/application/markdown';

const managed = 'https://res.cloudinary.com/portfolio-cloud/image/upload/photo.webp';
const otherTenant = 'https://res.cloudinary.com/another-cloud/image/upload/photo.webp';

function sanitize(markdown: string, allowed: readonly string[] = []) {
  return sanitizeManagedMarkdown(markdown, {
    allowedUrls: new Set(allowed),
    managedCloudName: 'portfolio-cloud',
  });
}

describe('managed Markdown URL sanitizer', () => {
  it('keeps allowlisted URLs and removes unregistered managed and cross-owner URLs', () => {
    expect(sanitize(`Allowed ${managed}`, [managed])).toBe(`Allowed ${managed}`);
    expect(sanitize(`Remove ${managed}`)).toBe('Remove ');
    expect(sanitize(`Other owner's ${managed}`, [])).toBe("Other owner's ");
  });

  it('leaves other Cloudinary tenants and external URLs untouched', () => {
    const external = 'https://images.example.test/photo.webp';
    expect(sanitize(`${otherTenant} ${external}`)).toBe(`${otherTenant} ${external}`);
  });

  it('recognizes scheme-relative and uppercase-host variants', () => {
    expect(sanitize('//RES.CLOUDINARY.COM/portfolio-cloud/image/upload/photo.webp'))
      .toBe('');
    const uppercase = 'HTTPS://RES.CLOUDINARY.COM/portfolio-cloud/image/upload/photo.webp';
    expect(sanitize(uppercase, [managed])).toBe(uppercase);
  });

  it('compares normalized URLs while preserving query, fragment, and transformations as identity', () => {
    const transformed = 'http://res.cloudinary.com:80/portfolio-cloud/image/upload/c_fill,w_320/photo%20one.webp?version=2#preview';
    const normalized = 'http://res.cloudinary.com/portfolio-cloud/image/upload/c_fill,w_320/photo%20one.webp?version=2#preview';
    expect(normalizeManagedAssetUrl(transformed)).toBe(normalized);
    expect(sanitize(transformed, [normalized])).toBe(transformed);
    expect(sanitize(transformed, [normalized.replace('w_320', 'w_321')])).toBe('');
    expect(sanitize(transformed, [normalized.replace('version=2', 'version=3')])).toBe('');
    expect(sanitize(transformed, [normalized.replace('#preview', '#other')])).toBe('');
  });

  it('fails closed for every Cloudinary tenant when no configured tenant is available', () => {
    const markdown = `${managed} ${otherTenant} https://images.example.test/photo.webp`;
    expect(sanitizeManagedMarkdown(markdown, {
      allowedUrls: new Set(),
      managedCloudName: undefined,
    })).toBe('  https://images.example.test/photo.webp');
    expect(sanitizeManagedMarkdown(`${otherTenant}`, {
      allowedUrls: new Set([otherTenant]),
      managedCloudName: undefined,
    })).toBe(otherTenant);
  });

  it.each([
    ['inline link', `[label](${managed})`, '[label]()'],
    ['inline image', `![alt](${managed})`, '![alt]()'],
    ['reference definition', `[asset]: ${managed}`, '[asset]: '],
    ['autolink', `<${managed}>`, '<>'],
    ['HTML src', `<img src="${managed}">`, '<img src="">'],
    ['HTML href', `<a href='${managed}'>link</a>`, `<a href=''>link</a>`],
    ['media directive', `::media{src="${managed}"}`, '::media{src=""}'],
    ['plain URL', managed, ''],
  ])('removes managed URLs in %s', (_form, input, expected) => {
    expect(sanitize(input)).toBe(expected);
  });

  it('does not absorb trailing punctuation or Markdown closing parentheses', () => {
    expect(sanitize(`See ${managed}), next.`)).toBe('See ), next.');
    expect(sanitize(`[label](${managed})`)).toBe('[label]()');
    expect(sanitize(`See ${managed}?`)).toBe('See ?');
  });
});
