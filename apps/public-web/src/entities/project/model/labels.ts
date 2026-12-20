// Korean labels for project enum values shown to visitors. The API returns the raw values.
export const participationLabels = { individual: '개인', team: '팀' } as const;
export const statusLabels = { in_progress: '진행 중', completed: '완료', on_hold: '보류' } as const;

export function projectOptionLabel(group: string, id: string, fallback: string): string {
  if (group === 'participation' && Object.hasOwn(participationLabels, id)) {
    return participationLabels[id as keyof typeof participationLabels];
  }
  if (group === 'status' && Object.hasOwn(statusLabels, id)) {
    return statusLabels[id as keyof typeof statusLabels];
  }
  return fallback;
}
