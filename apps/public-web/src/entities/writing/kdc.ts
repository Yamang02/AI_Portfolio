/**
 * KDC (한국십진분류법) names as code constants; the classification itself does not change.
 * Main classes (주류) cover every code, and the 000s sections (요목) that most development
 * writing falls under get their finer names, so 004 reads 컴퓨터과학 rather than 총류.
 */
export const KDC_CLASSES: Readonly<Record<string, string>> = {
  '0': '총류', '1': '철학', '2': '종교', '3': '사회과학', '4': '자연과학',
  '5': '기술과학', '6': '예술', '7': '언어', '8': '문학', '9': '역사',
};
const KDC_SECTIONS: Readonly<Record<string, string>> = {
  '001': '지식 및 학문 일반', '003': '이론 체계 및 시스템',
  '004': '컴퓨터과학', '005': '프로그래밍, 프로그램, 데이터',
};
export const kdcName = (code?: string) => code
  ? (KDC_SECTIONS[code.slice(0, 3)] ?? KDC_CLASSES[code.charAt(0)] ?? code)
  : undefined;
export const kdcLabel = (code?: string) => code ? `${code} · ${kdcName(code)}` : undefined;
