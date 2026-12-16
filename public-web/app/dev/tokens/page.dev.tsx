const colors = ['bg-base', 'bg-subtle', 'bg-muted', 'bg-surface-brand', 'bg-overlay', 'text-primary', 'text-secondary', 'text-muted', 'text-on-action-primary', 'action-primary-default', 'border-strong', 'border-default', 'border-focus'];
const textStyles = ['display-lg', 'display-md', 'heading-1', 'heading-2', 'heading-3', 'body-md', 'body-sm', 'caption'];
const spaces = [2, 3, 6, 8, 10, 16, 11];

export default function TokenSample() {
  return <main style={{ padding: 'var(--ds-spacing-8)' }}>
    <h1>토큰 견본</h1>
    <section><h2>색상</h2>{colors.map((color) => <div key={color} style={{ display: 'flex', alignItems: 'center', gap: 'var(--ds-spacing-2)' }}><span aria-hidden="true" style={{ display: 'inline-block', width: 'var(--ds-spacing-11)', height: 'var(--ds-spacing-11)', background: `var(--ds-color-${color})`, border: '1px solid var(--ds-color-border-default)' }} /><code>--ds-color-{color}</code></div>)}</section>
    <section><h2>글자</h2>{textStyles.map((style) => <p key={style} style={{ fontSize: `var(--ds-text-${style}-size)`, lineHeight: `var(--ds-text-${style}-leading)`, fontWeight: `var(--ds-text-${style}-weight)` }}>{style} — 한글과 Portfolio 2026</p>)}<p style={{ fontFamily: 'var(--ds-font-point)' }}>포인트 글꼴 Pretendard 대체</p><p style={{ fontFamily: 'var(--ds-font-mono)' }}>IBM Plex Mono 0123456789</p></section>
    <section><h2>간격과 선</h2>{spaces.map((space) => <div key={space}><code>--ds-spacing-{space}</code><div style={{ width: `var(--ds-spacing-${space})`, height: 'var(--ds-spacing-2)', background: 'var(--ds-color-action-primary-default)' }} /></div>)}<p style={{ borderTop: 'var(--ds-border-width-thin) solid var(--ds-color-border-strong)' }}>thin</p><p style={{ borderTop: 'var(--ds-border-width-medium) solid var(--ds-color-border-strong)' }}>medium</p><button type="button">포커스 견본</button></section>
  </main>;
}
