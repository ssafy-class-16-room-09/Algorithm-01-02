import fs from 'node:fs';
import path from 'node:path';

export const SOLUTIONS_ROOT = 'solutions';
export const REGISTER_MARKER = '<!-- algo-study:registered -->';
export const REVIEW_MARKER = '<!-- algo-study:submission-check -->';

export function checklistMarker(dir) {
  return `<!-- algo-study:checklist:${dir} -->`;
}

/**
 * GitHub 이슈 폼(issue form)이 만들어내는 마크다운 본문을 { 라벨: 값 } 으로 변환한다.
 * 본문은 "### 필드명\n\n값" 블록이 반복되는 형태다.
 */
export function parseIssueForm(body = '') {
  const fields = {};
  const blocks = body.replace(/\r\n/g, '\n').split(/^###[ \t]+/m).slice(1);
  for (const block of blocks) {
    const nl = block.indexOf('\n');
    if (nl === -1) continue;
    const key = block.slice(0, nl).trim();
    const value = block.slice(nl + 1).trim();
    fields[key] = value === '_No response_' ? '' : value;
  }
  return fields;
}

const PLATFORM_LABELS = new Map([
  ['swea', 'SWEA'],
  ['pgs', '프로그래머스'],
  ['leetcode', 'LeetCode'],
  ['ct', '코드트리'],
  ['boj', '백준'],
  ['jungol', '정올'],
]);

export function platformLabel(key) {
  return PLATFORM_LABELS.get(key) ?? key;
}

function hostIs(hostname, domain) {
  return hostname === domain || hostname.endsWith(`.${domain}`);
}

function platformKeyFromHostname(hostname) {
  if (hostIs(hostname, 'swexpertacademy.com')) return 'swea';
  if (hostIs(hostname, 'programmers.co.kr')) return 'pgs';
  if (hostname === 'leetcode.com' || hostname === 'www.leetcode.com') return 'leetcode';
  if (hostIs(hostname, 'codetree.ai')) return 'ct';
  if (hostIs(hostname, 'acmicpc.net') || hostname === 'boj.kr') return 'boj';
  if (hostIs(hostname, 'jungol.co.kr')) return 'jungol';
  return null;
}

/** 문제 링크 도메인으로부터 플랫폼을 추정한다. 알 수 없는 도메인이면 null. */
export function urlPlatformKey(url = '') {
  try {
    return platformKeyFromHostname(new URL(url).hostname);
  } catch {
    return null;
  }
}

/** 백준 단축 URL과 백준·정올의 쿼리 문자열을 정리한다. */
export function canonicalProblemUrl(pKey, url, number) {
  if (!/^\d+$/.test(number || '')) return url;
  if (pKey === 'boj') return `https://acmicpc.net/problem/${number}`;
  if (pKey === 'jungol') return `https://jungol.co.kr/problem/${number}`;
  return url;
}

/** 프로그래머스·백준·정올 문제 번호와 코드트리 문제 슬러그를 링크에서 추출한다. */
export function problemNumberFromUrl(url = '') {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const { hostname, pathname } = parsed;
  switch (platformKeyFromHostname(hostname)) {
    case 'pgs':
      return pathname.match(/\/lessons\/(\d+)(?:\/|$)/)?.[1] ?? null;
    case 'ct':
      return pathname.match(/^\/(?:[\w-]+\/)*(?:frequent-problems|problems)\/([a-z0-9][a-z0-9-]*)(?:\/|$)/i)?.[1] ?? null;
    case 'boj':
      if (hostname === 'boj.kr') return pathname.match(/^\/(\d+)(?:\/|$)/)?.[1] ?? null;
      return pathname.match(/^\/problem\/(\d+)(?:\/|$)/)?.[1] ?? null;
    case 'jungol':
      return pathname.match(/^\/problem\/(\d+)(?:\/|$)/)?.[1] ?? null;
  }
  return null;
}

/** LeetCode 문제 URL의 title slug를 추출한다. */
export function leetcodeSlugFromUrl(url = '') {
  try {
    const parsed = new URL(url);
    if (urlPlatformKey(url) !== 'leetcode') return null;
    const match = parsed.pathname.match(/^\/problems\/([A-Za-z0-9-]+)(?:\/|$)/);
    return match ? match[1] : null;
  } catch {
    return null;
  }
}

/** LeetCode GraphQL 응답에서 문제 식별자와 제목을 추출한다. */
export function parseLeetCodeProblem(data) {
  const question = data?.data?.question;
  if (!question?.questionFrontendId || !question?.title) return null;
  return {
    number: String(question.questionFrontendId),
    title: String(question.title).trim(),
  };
}

/**
 * 프로그래머스 문제 페이지의 <title>은 로그인 없이도
 * "코딩테스트 연습 - {문제 제목} | 프로그래머스 스쿨" 형태로 내려온다.
 * 거기서 문제 제목만 뽑아낸다. 형식이 안 맞으면(사이트 개편 등) null.
 */
export function parseProgrammersTitle(html = '') {
  const m = html.match(/<title>\s*코딩테스트 연습 - (.+?)\s*\|\s*프로그래머스 스쿨\s*<\/title>/);
  return m ? m[1].trim() : null;
}

/** 백준 문제 페이지의 "{번호}번: {제목}"에서 제목을 추출한다. */
export function parseBojTitle(html = '', number) {
  const match = html.match(/<title>\s*(\d+)번:\s*([\s\S]+?)\s*<\/title>/);
  if (!match || (number && match[1] !== String(number))) return null;
  const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  const title = match[2].replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi, (entity, name) => {
    if (!name.startsWith('#')) return entities[name.toLowerCase()];
    const codePoint = Number(name.slice(1).replace(/^x/i, '0x'));
    return codePoint <= 0x10ffff ? String.fromCodePoint(codePoint) : entity;
  });
  return title.trim() || null;
}

/**
 * "문제 목록" 필드의 한 줄을 해석한다.
 * 형식: `링크 | 제목 | 번호(선택) | 난이도(선택) | 마감일(선택)`
 */
export function parseProblemLine(line) {
  const [url = '', title = '', number = '', difficulty = '', deadline = ''] = line
    .split('|')
    .map((s) => s.trim());
  return { url, title, number, difficulty, deadline };
}

export function weekDir(week) {
  return `week-${String(week).padStart(2, '0')}`;
}

export function problemDir(pKey, number) {
  return `${pKey}-${number}`;
}

/** solutions/week-01/swea-1859 */
export function problemPath(week, pKey, number) {
  return path.posix.join(SOLUTIONS_ROOT, weekDir(week), problemDir(pKey, number));
}

/**
 * solutions/week-01/swea-1859/codeforchoi/Solution.java 형태의 경로를 해석한다.
 * 규칙에 맞지 않으면 null.
 */
export function parseSolutionPath(filePath) {
  const m = filePath
    .replace(/\\/g, '/')
    .match(/^solutions\/week-(\d{2})\/([a-z]+)-([A-Za-z0-9_-]+)\/([^/]+)\/(.+)$/);
  if (!m) return null;
  const [, week, pKey, number, author, rest] = m;
  return {
    week: Number(week),
    weekDir: `week-${week}`,
    platform: pKey,
    number,
    author,
    file: rest,
    dir: `solutions/week-${week}/${pKey}-${number}/${author}`,
    problemDir: `solutions/week-${week}/${pKey}-${number}`,
  };
}

/** 풀이별 하위 폴더 이름에 허용되는 문자. */
export const SOLUTION_VARIANT_RE = /^(?!\.{1,2}$)[A-Za-z0-9._-]+$/;

/** 본인 폴더에 바로 둔 파일은 본인 폴더, 그 아래의 파일은 첫 하위 폴더가 풀이 루트다. */
export function solutionRoot(parsed) {
  const slash = parsed.file.indexOf('/');
  return slash === -1 ? parsed.dir : `${parsed.dir}/${parsed.file.slice(0, slash)}`;
}

/** 제출 및 현황 집계 대상으로 인정하는 풀이 파일인지 확인한다. */
export function isSolutionFile(filePath) {
  return /\.(java|py|js)$/.test(filePath);
}

/** .github/study-members.yml 의 members 목록. 없으면 레포 콜라보레이터로 대체. */
export async function getMembers({ github, context, workspace = process.cwd() }) {
  const file = path.join(workspace, '.github', 'study-members.yml');
  if (fs.existsSync(file)) {
    const raw = fs.readFileSync(file, 'utf8');
    const members = raw
      .split('\n')
      .map((line) => line.match(/^\s*-\s*([A-Za-z0-9][A-Za-z0-9-]*)\s*(?:#.*)?$/))
      .filter(Boolean)
      .map((m) => m[1]);
    if (members.length) return members;
  }
  const { owner, repo } = context.repo;
  const collaborators = await github.paginate(github.rest.repos.listCollaborators, {
    owner,
    repo,
    per_page: 100,
  });
  return collaborators.map((c) => c.login).filter((login) => !login.endsWith('[bot]'));
}

/** 마커가 들어간 댓글이 이미 있으면 수정하고, 없으면 새로 만든다. */
export async function upsertComment({ github, context, issue_number, marker, body }) {
  const { owner, repo } = context.repo;
  const comments = await github.paginate(github.rest.issues.listComments, {
    owner,
    repo,
    issue_number,
    per_page: 100,
  });
  const existing = comments.find((c) => (c.body || '').includes(marker));
  const full = `${marker}\n${body}`;
  if (existing) {
    await github.rest.issues.updateComment({ owner, repo, comment_id: existing.id, body: full });
    return { ...existing, body: full, updated: true };
  }
  const { data } = await github.rest.issues.createComment({ owner, repo, issue_number, body: full });
  return { ...data, updated: false };
}

/** 라벨이 없으면 만들고 붙인다. addLabels 만 쓰면 색이 임의로 정해져서 미리 만든다. */
export async function ensureLabels({ github, context, labels }) {
  const { owner, repo } = context.repo;
  for (const { name, color, description } of labels) {
    try {
      await github.rest.issues.getLabel({ owner, repo, name });
    } catch (err) {
      if (err.status !== 404) throw err;
      await github.rest.issues.createLabel({ owner, repo, name, color, description });
    }
  }
}

export function readProblemMeta(workspace, problemDirPath) {
  const file = path.join(workspace, problemDirPath, '.problem.json');
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}

/** 같은 URL로 이미 등록된 문제의 메타데이터를 찾는다. */
export function findProblemMetaByUrl(workspace, url) {
  for (const { meta } of iterateProblemMetas(workspace)) {
    if (meta.url === url) return meta;
  }
  return null;
}

function* iterateProblemMetas(workspace) {
  const root = path.join(workspace, SOLUTIONS_ROOT);
  if (!fs.existsSync(root)) return;
  for (const weekEntry of fs.readdirSync(root, { withFileTypes: true })) {
    if (!weekEntry.isDirectory() || !/^week-\d{2}$/.test(weekEntry.name)) continue;
    const weekPath = path.join(root, weekEntry.name);
    for (const problemEntry of fs.readdirSync(weekPath, { withFileTypes: true })) {
      if (!problemEntry.isDirectory()) continue;
      const dir = path.posix.join(SOLUTIONS_ROOT, weekEntry.name, problemEntry.name);
      const meta = readProblemMeta(workspace, dir);
      if (meta) yield { dir, meta };
    }
  }
}

/**
 * 특정 부모(주차) 이슈가 만든 문제 폴더를 solutions/ 전체에서 찾는다.
 * 부모 이슈 본문을 수정해 문제 목록이 바뀌면 예전 폴더가 남을 수 있어,
 * 그 폴더를 찾아 정리하는 데 쓴다.
 */
export function findProblemDirsByParentIssue(workspace, parentIssueNumber) {
  const results = [];
  for (const { dir, meta } of iterateProblemMetas(workspace)) {
    if (meta.parentIssue === parentIssueNumber) results.push(dir);
  }
  return results;
}
