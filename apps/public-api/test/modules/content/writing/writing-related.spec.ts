import {
  mapWritingRelatedRows,
  mergeWritingRelated,
} from '../../../../src/modules/content/writing/writing-related';

describe('writing related content', () => {
  it('maps incoming teaching and activity owners', () => {
    expect(mapWritingRelatedRows([
      {
        projectPublicId: null,
        projectTitle: null,
        writingPublicId: null,
        writingTitle: null,
        teachingId: 7,
        teachingPublicId: 'workshop',
        teachingTitle: '기록 워크숍',
        activityId: null,
        activityPublicId: null,
        activityTitle: null,
      },
      {
        projectPublicId: null,
        projectTitle: null,
        writingPublicId: null,
        writingTitle: null,
        teachingId: null,
        teachingPublicId: null,
        teachingTitle: null,
        activityId: 9,
        activityPublicId: 'community',
        activityTitle: '기록 모임',
      },
    ])).toEqual([
      { kind: 'teaching', publicId: 'workshop', title: '기록 워크숍' },
      { kind: 'activity', publicId: 'community', title: '기록 모임' },
    ]);
  });

  it('merges both directions and events without duplicates or self', () => {
    expect(mergeWritingRelated('self', [
      [
        { kind: 'project', publicId: 'archive', title: '기록 아카이브' },
        { kind: 'writing', publicId: 'self', title: '자기 글' },
      ],
      [
        { kind: 'project', publicId: 'archive', title: '기록 아카이브' },
        { kind: 'writing', publicId: 'other', title: '다른 글' },
        { kind: 'teaching', publicId: 'workshop', title: '기록 워크숍' },
      ],
      [
        { kind: 'event', publicId: 'spring', title: '봄 행사' },
        { kind: 'event', publicId: 'spring', title: '봄 행사' },
      ],
    ])).toEqual([
      { kind: 'project', publicId: 'archive', title: '기록 아카이브' },
      { kind: 'writing', publicId: 'other', title: '다른 글' },
      { kind: 'teaching', publicId: 'workshop', title: '기록 워크숍' },
      { kind: 'event', publicId: 'spring', title: '봄 행사' },
    ]);
  });
});
