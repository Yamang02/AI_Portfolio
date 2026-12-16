import { readFileSync } from 'node:fs';
import postcss from 'postcss';
import { describe, expect, it } from 'vitest';

const root = postcss.parse(readFileSync(new URL('./tokens.css', import.meta.url), 'utf8'));
const light = new Map<string, string>();
const dark = new Map<string, string>();
root.walkRules(':root', (rule) => {
  const target = rule.parent?.type === 'atrule' && rule.parent.params === '(prefers-color-scheme: dark)' ? dark : light;
  rule.walkDecls((decl) => { target.set(decl.prop, decl.value); });
});
const colors = {
  'bg-base': ['#FFFFFF', '#15191B'], 'bg-subtle': ['#F2F4F5', '#22282B'], 'bg-muted': ['#E3E8EA', '#2C3337'], 'bg-surface-brand': ['#E8F1EB', '#1F2E25'], 'bg-overlay': ['rgba(30,36,39,.32)', 'rgba(0,0,0,.56)'],
  'text-primary': ['#1E2427', '#E6EAEC'], 'text-secondary': ['#586064', '#9AA4A8'], 'text-muted': ['#9AA3A7', '#5C666A'], 'text-on-action-primary': ['#FFFFFF', '#15191B'], 'action-primary-default': ['#38684B', '#6FA884'], 'border-strong': ['#1E2427', '#E6EAEC'], 'border-default': ['#E3E8EA', '#2C3337'], 'border-focus': ['#38684B', '#6FA884'],
};
const typography = {
  'display-lg': ['36px', '1.25', '700'], 'display-md': ['30px', '1', '600'], 'heading-1': ['24px', '1.375', '700'], 'heading-2': ['20px', '1.375', '700'], 'heading-3': ['18px', '1.75', '500'], 'body-md': ['16px', '1.75', '400'], 'body-sm': ['14px', '1.5', '400'], caption: ['12px', '1.5', '400'],
};
describe('design system tokens', () => {
  it('matches both color tables through the global aliases', () => {
    for (const [name, [day, night]] of Object.entries(colors)) {
      expect(light.get(`--ds-color-${name}`)).toBe(`var(--ds-global-${name}-light)`);
      expect(dark.get(`--ds-color-${name}`)).toBe(`var(--ds-global-${name}-dark)`);
      expect(light.get(`--ds-global-${name}-light`)).toBe(day);
      expect(light.get(`--ds-global-${name}-dark`)).toBe(night);
    }
    expect(dark.size).toBe(13);
  });
  it('matches type, spacing and border tables', () => {
    for (const [name, values] of Object.entries(typography)) {
      ['size', 'leading', 'weight'].forEach((part, index) => expect(light.get(`--ds-text-${name}-${part}`)).toBe(values[index]));
    }
    for (const [name, value] of Object.entries({ 2: '8px', 3: '12px', 6: '24px', 8: '32px', 10: '40px', 16: '64px', 11: '44px' })) expect(light.get(`--ds-spacing-${name}`)).toBe(value);
    expect(light.get('--ds-border-width-thin')).toBe('1px');
    expect(light.get('--ds-border-width-medium')).toBe('2px');
  });
});

