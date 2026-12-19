import type { Series } from "../model";
export const series: readonly Series[] = [
  // Series first and last writing, with three entries; writing in multiple Series.
  {
    publicId: "building",
    title: "만드는 과정",
    summary: "만들며 남긴 기록",
    writingCount: 3,
    writingIds: ["archive-story", "note", "essay"]
  },
  // The same writings have a different Series order.
  {
    publicId: "notes",
    title: "기록 노트",
    writingCount: 2,
    writingIds: ["note", "archive-story"]
  }
];
