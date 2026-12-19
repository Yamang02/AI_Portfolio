import { readdirSync, readFileSync } from 'node:fs';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';
import { colors, spaces, typography } from './token-table';

const root = postcss.parse(readFileSync(new URL('./tokens.css', import.meta.url), 'utf8'));
const light = new Map<string, string>();
const dark = new Map<string, string>();
root.walkRules(':root', (rule) => {
  const target = rule.parent?.type === 'atrule' && rule.parent.params === '(prefers-color-scheme: dark)'
    ? dark : light;
  rule.walkDecls((decl) => { target.set(decl.prop, decl.value); });
});

describe('design system tokens and specimen values', () => {
  it('matches both color tables through the global aliases', () => {
    for (const [name, [day, night]] of Object.entries(colors)) {
      expect(light.get(`--ds-color-${name}`)).toBe(`var(--ds-global-${name}-light)`);
      expect(dark.get(`--ds-color-${name}`)).toBe(`var(--ds-global-${name}-dark)`);
      expect(light.get(`--ds-global-${name}-light`)).toBe(day);
      expect(light.get(`--ds-global-${name}-dark`)).toBe(night);
    }
    expect(dark.size).toBe(14);
  });
  it('matches type, spacing and border tables', () => {
    for (const [name, values] of Object.entries(typography)) {
      ['size', 'leading', 'weight'].forEach((part, index) => {
        expect(light.get(`--ds-text-${name}-${part}`)).toBe(values[index]);
      });
    }
    for (const [name, value] of Object.entries(spaces)) {
      expect(light.get(`--ds-spacing-${name}`)).toBe(value);
    }
    expect(light.get('--ds-border-width-thin')).toBe('1px');
    expect(light.get('--ds-border-width-medium')).toBe('2px');
  });

  it('defines every referenced design-system token in shared styles', () => {
    const sourceRoot = new URL('../..', import.meta.url);
    const stylesRoot = new URL('./', import.meta.url);
    const readFiles = (directory: URL, extension: RegExp): URL[] => readdirSync(directory, { withFileTypes: true })
      .flatMap((entry) => {
        const entryUrl = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, directory);
        return entry.isDirectory() ? readFiles(entryUrl, extension) : extension.test(entry.name) ? [entryUrl] : [];
      });
    const sourceFiles = readFiles(sourceRoot, /\.(?:css|tsx|ts)$/);
    const styleFiles = readFiles(stylesRoot, /\.css$/);
    const definitions = new Set(styleFiles.flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/(--ds-[\w-]+)\s*:/g)].map((match) => match[1])));
    const references = new Set(sourceFiles.flatMap((file) =>
      [...readFileSync(file, 'utf8').matchAll(/var\(\s*(--ds-[\w-]+)\s*(?:,|\))/g)].map((match) => match[1])));
    expect([...references].filter((name) => !definitions.has(name)).sort()).toEqual([]);
  });
});
