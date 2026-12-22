import { mapPublicLinks, mapRoleIntros } from '../../../src/modules/presentation/resume/resume-projection';

describe('Resume projection mappers', () => {
  it('omits unset role introductions', () => {
    expect(mapRoleIntros({ developer: 'Builds software', educator: null, entrepreneur: '' }))
      .toEqual({ developer: 'Builds software' });
    expect(mapRoleIntros({ developer: null, educator: null, entrepreneur: null })).toBeUndefined();
  });

  it('keeps valid public links in stored order and rejects malformed or unsafe values', () => {
    expect(mapPublicLinks([
      { url: 'https://first.example.invalid', label: 'First' },
      { url: 'https://second.example.invalid' },
      { url: 'javascript:alert(1)' },
      { url: 7 },
      null,
    ])).toEqual([
      { url: 'https://first.example.invalid', label: 'First' },
      { url: 'https://second.example.invalid' },
    ]);
  });
});
