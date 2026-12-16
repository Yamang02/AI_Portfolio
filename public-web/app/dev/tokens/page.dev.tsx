import { colors, spaces, typography } from '@/shared/styles/token-table';
import styles from './page.module.css';

export default function TokenSample() {
  return (
    <main className={styles.board}>
      <header className={styles.header}>
        <p className={styles.eyebrow}>DESIGN SYSTEM / SPECIMEN</p>
        <h1>토큰 견본</h1>
        <p>색상, 글자, 간격과 선의 기준을 살펴봅니다.</p>
      </header>
      <section className={styles.section} aria-labelledby="colors">
        <h2 id="colors">색상 <span>Colors</span></h2>
        <p>밝은 테마와 어두운 테마의 값을 함께 비교합니다.</p>
        <div className={styles.colorGrid}>
          {Object.entries(colors).map(([name, [light, dark]]) => (
            <article className={styles.card} key={name}>
              <code>--ds-color-{name}</code>
              <div className={styles.swatchGrid}>
                {[['Light', light], ['Dark', dark]].map(([label, value]) => (
                  <div key={label} className={styles.swatchItem}>
                    <div className={styles.swatch} style={{ backgroundColor: value }} aria-hidden="true" />
                    <span>{label}</span><code>{value}</code>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className={styles.section} aria-labelledby="type">
        <h2 id="type">글자 <span>Typography</span></h2>
        <div className={styles.typeList}>
          {Object.entries(typography).map(([name, [size, leading, weight]]) => (
            <div className={styles.typeRow} key={name}>
              <div><code>{name}</code><p>{size} / {leading} / {weight}</p></div>
              <p style={{ fontSize: `var(--ds-text-${name}-size)`, lineHeight: `var(--ds-text-${name}-leading)`,
                fontWeight: `var(--ds-text-${name}-weight)` }}>한글과 Portfolio 2026</p>
            </div>
          ))}
        </div>
        <div className={styles.fonts}>
          <div><code>--ds-font-sans</code><p className={styles.sans}>프리텐다드 Portfolio 0123456789</p></div>
          <div><code>--ds-font-mono</code><p className={styles.mono}>IBM Plex Mono 0123456789</p></div>
          <div><code>--ds-font-point</code><p className={styles.point}>리틱체 Portfolio 0123456789</p>
            <p>REATICFixed가 없으면 Pretendard로 대체됩니다.</p></div>
        </div>
      </section>
      <section className={styles.section} aria-labelledby="spacing">
        <h2 id="spacing">간격과 선 <span>Spacing &amp; borders</span></h2>
        <div className={styles.spacingList}>
          {Object.entries(spaces).map(([name, value]) => (
            <div className={styles.spacingRow} key={name}>
              <code>--ds-spacing-{name}</code><span>{value}</span>
              <div className={styles.bar} style={{ width: `var(--ds-spacing-${name})` }} />
            </div>
          ))}
        </div>
        <div className={styles.lines}>
          <p className={styles.thin}><code>--ds-border-width-thin</code> · 1px</p>
          <p className={styles.medium}><code>--ds-border-width-medium</code> · 2px</p>
          <button type="button" className={styles.focusButton}>키보드 포커스 견본</button>
          <p>모서리 반경 0 / 그림자 없음</p>
        </div>
      </section>
    </main>
  );
}
