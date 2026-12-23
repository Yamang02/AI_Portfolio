import { projectWritingListSummary } from '../../../../src/modules/content/writing/writing-list-projection';

describe('writing list summary projection', () => {
  it('returns the summary for an article that has one', () => {
    const result = projectWritingListSummary(
      {
        id: 84,
        type: 'article',
        title: 'AI에게 글 수정을 맡기는 방법',
        summary: '글 수정 위임 요약',
        content: '본문 첫 문장',
      },
      [],
      undefined,
    );
    expect(result).toEqual({ summary: '글 수정 위임 요약' });
  });

  it('derives the excerpt from content when the summary is absent', () => {
    const result = projectWritingListSummary(
      {
        id: 85,
        type: 'article',
        title: '요약 없는 글',
        summary: null,
        content: '## 소제목\n\n본문 첫 문장',
      },
      [],
      undefined,
    );
    expect(result).toEqual({ excerpt: '본문 첫 문장' });
  });

  it('returns an excerpt for a title-less note without a summary', () => {
    const result = projectWritingListSummary(
      {
        id: 86,
        type: 'note',
        title: null,
        summary: null,
        content: '메모 본문',
      },
      [],
      undefined,
    );
    expect(result).toEqual({ excerpt: '메모 본문' });
  });

  it('returns summary and a summary-derived excerpt for a title-less note with a summary', () => {
    const result = projectWritingListSummary(
      {
        id: 87,
        type: 'note',
        title: null,
        summary: '메모 요약',
        content: '메모 본문',
      },
      [],
      undefined,
    );
    expect(result).toEqual({ summary: '메모 요약', excerpt: '메모 요약' });
  });
});
