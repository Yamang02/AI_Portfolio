import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const map = JSON.parse(fs.readFileSync(path.join(root, 'scripts', 'verify-map.json'), 'utf8'));

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const includeE2e = args.includes('--e2e');
const given = args.filter((arg) => !arg.startsWith('--'));

if (args.includes('--help')) {
  console.log('사용법: node scripts/verify.mjs [--dry-run] [--e2e] [변경 파일 경로...]');
  console.log('경로를 생략하면 작업 트리 변경, 없으면 dev와의 diff를 사용합니다.');
  process.exit(0);
}

function gitLines(commandArgs) {
  const result = spawnSync('git', commandArgs, { cwd: root, encoding: 'utf8' });
  if (result.status !== 0) return [];
  return result.stdout.split('\n').map((line) => line.trim()).filter(Boolean);
}

function defaultPaths() {
  const result = spawnSync('git', ['status', '--porcelain'], { cwd: root, encoding: 'utf8' });
  const status = result.status === 0 ? result.stdout.split('\n').filter(Boolean) : [];
  const paths = status.map((line) => line.slice(3).split(' -> ').pop());
  if (paths.length > 0) return paths;
  const base = gitLines(['merge-base', 'dev', 'HEAD'])[0];
  if (!base || base === gitLines(['rev-parse', 'HEAD'])[0]) return [];
  return gitLines(['diff', '--name-only', `${base}..HEAD`]);
}

function fill(template, rel) {
  const segments = rel.split('/');
  return template
    .replaceAll('{rel}', rel)
    .replaceAll('{relNoExt}', rel.replace(/\.(spec|test)\.[^.]+$/, '').replace(/\.[^.]+$/, ''))
    .replaceAll('{seg1}', segments[0] ?? '')
    .replaceAll('{seg2}', segments[1] ?? segments[0] ?? '');
}

function hasTestFile(dir) {
  const absolute = path.join(root, dir);
  if (!fs.existsSync(absolute)) return false;
  return fs.readdirSync(absolute, { recursive: true })
    .some((entry) => /\.(test|spec)\.[^.]+$/.test(String(entry)));
}

const paths = (given.length > 0 ? given : defaultPaths())
  .map((entry) => entry.replaceAll('\\', '/').replace(/^\.\//, ''));

if (paths.length === 0) {
  console.log('변경 파일이 없습니다. 경로를 인자로 주세요.');
  process.exit(0);
}

const selected = new Map();
const gaps = [];
const notes = new Set();

for (const filePath of paths) {
  const rule = map.rules.find((candidate) => filePath.startsWith(candidate.match));
  if (!rule) {
    gaps.push(`${filePath} — 매핑 없음`);
    continue;
  }
  if (rule.gap) {
    gaps.push(`${filePath} — ${rule.gap}`);
    continue;
  }
  const rel = filePath.slice(rule.match.length);
  if (rule.checkDir && !hasTestFile(fill(rule.checkDir, rel))) {
    gaps.push(`${filePath} — ${fill(rule.checkDir, rel)}에 테스트 없음`);
    continue;
  }
  if (rule.heavy && !includeE2e) {
    gaps.push(`${filePath} — e2e는 기본 제외 (--e2e로 실행)`);
    continue;
  }
  if (rule.note) notes.add(rule.note);
  if (!selected.has(rule.runner)) selected.set(rule.runner, new Set());
  for (const template of rule.filter) selected.get(rule.runner).add(fill(template, rel));
}

const runners = {
  vitest: (filters) => ({
    cwd: 'apps/public-web',
    command: [path.join(root, 'apps/public-web/node_modules/.bin/vitest'), 'run', ...filters],
  }),
  jest: (filters) => ({
    cwd: 'apps/public-api',
    command: [path.join(root, 'apps/public-api/node_modules/.bin/jest'), ...filters, '--runInBand', '--selectProjects', 'unit', 'http'],
  }),
  profile: (filters) => ({
    cwd: 'apps/profile',
    command: [process.execPath, '--experimental-strip-types', '--test', ...expandGlobs('apps/profile', filters)],
  }),
  playwright: (filters) => ({
    cwd: 'apps/public-web',
    command: [path.join(root, 'apps/public-web/node_modules/.bin/playwright'), 'test', ...filters],
  }),
};

function expandGlobs(cwd, filters) {
  return filters.flatMap((filter) => {
    if (!filter.includes('*')) return [filter];
    const dir = path.dirname(filter);
    const pattern = new RegExp(`^${path.basename(filter).replaceAll('.', '\\.').replaceAll('*', '.*')}$`);
    return fs.readdirSync(path.join(root, cwd, dir))
      .filter((entry) => pattern.test(entry))
      .sort()
      .map((entry) => `${dir}/${entry}`);
  });
}

console.log(`변경 ${paths.length}개`);
let failed = false;

for (const [runner, filterSet] of selected) {
  const filters = [...filterSet].sort();
  const { cwd, command } = runners[runner](filters);
  console.log(`\n[${runner}] ${filters.join(' ')}`);
  if (map.gaps[runner]) console.log(`  참고: ${map.gaps[runner]}`);
  if (dryRun) {
    const shown = command.map((part) => {
      const relative = path.relative(root, part);
      return relative && !relative.startsWith('..') ? relative : path.basename(part);
    });
    console.log(`  (dry-run) cd ${cwd} && ${shown.join(' ')}`);
    continue;
  }
  const started = Date.now();
  const result = spawnSync(command[0], command.slice(1), { cwd: path.join(root, cwd), stdio: 'inherit' });
  const seconds = ((Date.now() - started) / 1000).toFixed(1);
  console.log(`[${runner}] ${result.status === 0 ? '통과' : `실패 (exit ${result.status})`} — ${seconds}s`);
  if (result.status !== 0) failed = true;
}

for (const note of notes) console.log(`\n참고: ${note}`);
if (gaps.length > 0) {
  console.log('\n자동 테스트 공백 (미검증 아님 — 스크린샷·computed style·라이브 응답·로그·diff 중 가장 싼 자체 검증 선택 가능):');
  for (const gap of gaps) console.log(`  ${gap}`);
}
if (selected.size === 0) console.log('\n실행할 테스트가 없습니다.');

process.exit(failed ? 1 : 0);
