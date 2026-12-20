import type { ResumePage, ResumeRow } from "../model";
const row: ResumeRow = {
  title: "기록 아카이브",
  kind: "project",
  period: {
    start: {
      value: "2023-03",
      precision: "month"
    },
    end: {
      value: "2024-02",
      precision: "month"
    }
  },
  href: "/projects/archive",
  publishedAt: "2024-04-01",
  summary: "기록을 탐색하는 도구",
  technologies: ["TypeScript", "React"]
};
const garden: ResumeRow = {
  title: "작은 정원",
  kind: "project",
  period: {
    start: {
      value: "2021",
      precision: "year"
    },
    ongoing: true
  },
  href: "/projects/garden",
  publishedAt: "2023-01-01",
  technologies: ["TypeScript"]
};
const map: ResumeRow = {
  title: "동네 지도",
  kind: "project",
  period: {
    start: {
      value: "2020-02",
      precision: "month"
    },
    end: {
      value: "2020-10",
      precision: "month"
    }
  },
  href: "/projects/map",
  publishedAt: "2021-01-01",
  summary: "가상의 장소를 잇는 지도",
  technologies: ["React"]
};
const base = {
  name: "가상의 이름",
  nickname: "가상 닉네임",
  headline: "기록을 만드는 사람",
  summary: "가상의 소개 문장입니다.",
  imageUrl: "/fixtures/character.svg",
  links: [
    { label: "GitHub", url: "https://github.com/example" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/example" }
  ]
};
const workRows: ResumeRow[] = [
  { title: "수석 개발자", kind: "work", period: { start: { value: "2022-03", precision: "month" }, ongoing: true }, organization: "가상 연구소", role: "개발",
    highlights: ["사내 데이터 파이프라인 재설계", "배포 시간 단축", "신규 서비스 백엔드 개발", "운영 지표 대시보드 구축"] },
  { title: "소프트웨어 개발자", kind: "work", period: { start: { value: "2018-01", precision: "month" }, end: { value: "2022-02", precision: "month" } }, organization: "가상 회사", role: "개발" },
];
const educationRow: ResumeRow = {
  title: "문헌정보학 학사",
  kind: "education",
  period: { start: { value: "2014", precision: "year" }, end: { value: "2018", precision: "year" } },
  organization: "가상대학교"
};

const exampleTimeline = Array.from({ length: 13 }, (_, offset) => {
  const year = 2021 - offset;
  const teachingIndex = year - 2009;
  const projectIndex = year - 2010;
  const rows: ResumeRow[] = [{
    title: `가상 교육 ${teachingIndex + 1}`,
    kind: "teaching",
    period: {
      start: { value: `${year}-04`, precision: "month" },
      end: { value: `${year}-05`, precision: "month" }
    },
    href: `/teaching/teaching-example-${teachingIndex + 1}`,
    organization: "가상 도서관",
    role: teachingIndex % 2 === 0 ? "강사" : "멘토"
  }];
  if (projectIndex >= 0) {
    rows.push({
      title: `가상 프로젝트 ${projectIndex + 1}`,
      kind: "project",
      period: {
        start: { value: `${year}-01`, precision: "month" },
        end: { value: `${year}-06`, precision: "month" }
      },
      href: `/projects/project-example-${projectIndex + 1}`
    });
  }
  if (year === 2021) rows.push(garden);
  if (year === 2020) {
    rows.push(map, {
      title: "가상 독서 모임",
      kind: "activity",
      period: { start: { value: "2020", precision: "year" } },
      href: "/activities/reading"
    });
  }
  rows.sort((a, b) => (b.period.start?.value ?? b.period.end?.value ?? '').localeCompare(a.period.start?.value ?? a.period.end?.value ?? ''));
  return { id: `timeline-${year}`, title: String(year), groups: [{ rows }] };
});

export const resumePages: readonly ResumePage[] = [
  {
    ...base,
    page: "timeline",
    sections: [
      {
        id: "timeline-2024",
        title: "2024",
        groups: [
          {
            event: {
              publicId: "spring",
              title: "봄 행사",
              period: {
                start: {
                  value: "2024-03",
                  precision: "month"
                }
              }
            },
            rows: [
              {
                title: "기록 워크숍",
                kind: "teaching",
                period: {
                  start: {
                    value: "2024-03",
                    precision: "month"
                  }
                },
                href: "/teaching/workshop"
              },
              {
                title: "기록 모임",
                kind: "activity",
                period: {
                  start: {
                    value: "2024-03",
                    precision: "month"
                  }
                },
                href: "/activities/community"
              }
            ]
          }
        ]
      },
      {
        id: "timeline-2023",
        title: "2023",
        groups: [
          { rows: [row, ...workRows, educationRow, {
            // Public certification without a detail page exercises plain-text Resume titles.
            title: "가상 자격 인증",
            kind: "certification",
            period: { start: { value: "2023-01", precision: "month" } },
            organization: "가상 인증 기관"
          }] }
        ]
      },
      {
        id: "timeline-2022",
        title: "2022",
        groups: [
          {
            rows: [
              {
                title: "작은 멘토링",
                kind: "teaching",
                period: {
                  start: {
                    value: "2022",
                    precision: "year"
                  }
                },
                href: "/teaching/mentoring"
              }
            ]
          }
        ]
      },
      ...exampleTimeline
    ]
  },
  {
    ...base,
    page: "developer",
    headline: "개발자",
    sections: [
      {
        id: "projects",
        title: "주요 프로젝트",
        groups: [
          { rows: [row, garden, map, { ...row, title: "가상 프로젝트 1", href: "/projects/project-example-1", publishedAt: "2019-07-01" }] }
        ]
      },
      {
        id: "learning",
        title: "학습",
        groups: []
      }
    ]
  },
  {
    ...base,
    page: "educator",
    headline: "교육자",
    sections: [
      {
        id: "teaching",
        title: "교육 활동",
        groups: [
          {
            title: "워크숍",
            event: {
              publicId: "spring",
              title: "봄 행사",
              period: {
                start: {
                  value: "2024-03",
                  precision: "month"
                }
              }
            },
            rows: [
              {
                title: "기록 워크숍",
                kind: "teaching",
                period: {
                  start: {
                    value: "2024-03",
                    precision: "month"
                  }
                },
                href: "/teaching/workshop"
              }
            ]
          }
        ]
      },
      {
        id: "teaching-career",
        title: "교직 경력",
        groups: [{ rows: [{
          title: "기록 교육 강사",
          kind: "teaching",
          period: { start: { value: "2020-03", precision: "month" }, ongoing: true },
          organization: "가상 도서관"
        }] }]
      },
      { id: "education", title: "학력", groups: [{ rows: [educationRow] }] }
    ]
  },
  {
    ...base,
    page: "entrepreneur",
    headline: "사업가",
    sections: [
      {
        id: "entrepreneur-projects",
        title: "프로젝트",
        groups: [
          { rows: [row, garden, map] }
        ]
      }
    ],
    company: {
      name: "가상 회사",
      description: "가상의 회사 소개",
      url: "https://example.com"
    }
  },
];
