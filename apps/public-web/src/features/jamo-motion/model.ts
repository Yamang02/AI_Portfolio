const INITIALS = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
const VOWELS = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const FINALS = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
type Parts = [string, string, string];

export function frameTimes(count: number, total = 700): number[] {
  if (!Number.isFinite(count) || count <= 0 || !Number.isFinite(total) || total < 0) return [];
  return Array.from({ length: count }, (_, index) => total * (1 - (1 - (index + 1) / count) ** 0.25));
}

function split(char: string): Parts {
  const n = char.charCodeAt(0) - 0xac00;
  if (n < 0 || n >= 11172) return [char, '', ''];
  return [INITIALS[Math.floor(n / 588)] ?? '', VOWELS[Math.floor(n % 588 / 28)] ?? '', FINALS[n % 28] ?? ''];
}

function join([initial, vowel, final]: Parts): string {
  const i = INITIALS.indexOf(initial);
  const v = VOWELS.indexOf(vowel);
  const f = FINALS.indexOf(final);
  if (i >= 0 && v >= 0 && f >= 0) return String.fromCharCode(0xac00 + (i * 21 + v) * 28 + f);
  return initial + vowel + final;
}

export function makeFrames(from: string, to: string): string[] {
  const source = [...from].map(split);
  const target = [...to].map(split);
  const size = Math.max(source.length, target.length);
  const current: Parts[] = Array.from({ length: size }, (_, i) => source[i] ?? ['', '', '']);
  const frames: string[] = [];
  const save = () => frames.push(current.map(join).join(''));
  const change = (i: number, order: (0 | 1 | 2)[]) => {
    const next = target[i] ?? ['', '', ''];
    const parts = current[i];
    if (!parts) return;
    for (const part of order) {
      if (parts[part] !== next[part]) {
        parts[part] = next[part];
        save();
      }
    }
  };
  const shared = Math.min(source.length, target.length);
  if (target.length < source.length) {
    for (let i = source.length - 1; i >= target.length; i--) change(i, [2, 1, 0]);
    for (let i = shared - 1; i >= 0; i--) change(i, [2, 1, 0]);
  } else if (target.length > source.length) {
    for (let i = 0; i < shared; i++) change(i, [2, 1, 0]);
    for (let i = shared; i < target.length; i++) change(i, [0, 1, 2]);
  } else {
    for (let i = 0; i < shared; i++) change(i, [2, 1, 0]);
  }
  return frames;
}
