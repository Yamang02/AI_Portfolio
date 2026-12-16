import { describe, expect, it } from 'vitest';

// 예시 단위 테스트. Vitest 실행 경로를 확인한다. P02의 첫 단위 테스트가 생기면 지운다.
describe('vitest setup', () => {
  it('runs TypeScript tests under src', () => {
    const precisions: readonly string[] = ['year', 'month'];

    expect(precisions).toHaveLength(2);
  });
});
