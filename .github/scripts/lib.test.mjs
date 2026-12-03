import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  canonicalProblemUrl,
  checklistMarker,
  findProblemDirsByParentIssue,
  isSolutionFile,
  leetcodeSlugFromUrl,
  parseBojTitle,
  parseLeetCodeProblem,
  parseIssueForm,
  parseProblemLine,
  parseProgrammersTitle,
  parseSolutionPath,
  platformLabel,
  problemDir,
  problemPath,
  problemNumberFromUrl,
  solutionRoot,
  urlPlatformKey,
  weekDir,
} from './lib.mjs';

test('parseIssueForm: "### 필드" 블록을 라벨-값 맵으로 바꾼다', () => {
  const body = ['### 주차', '', '1', '', '### 문제 목록', '', 'line1', 'line2', '', '### 메모', '', '_No response_'].join('\n');
  const fields = parseIssueForm(body);
  assert.equal(fields['주차'], '1');
  assert.equal(fields['문제 목록'], 'line1\nline2');
  assert.equal(fields['메모'], ''); // _No response_ 는 빈 문자열로 취급
});

test('parseProblemLine: 파이프로 구분된 줄을 필드로 나눈다', () => {
  const line = 'https://x.com/1 | 제목 | 42 | Lv.2 | 2026-08-10';
  assert.deepEqual(parseProblemLine(line), {
    url: 'https://x.com/1',
    title: '제목',
    number: '42',
    difficulty: 'Lv.2',
    deadline: '2026-08-10',
  });
});

test('parseProblemLine: 뒤 필드가 생략돼도 빈 문자열로 채운다', () => {
  const result = parseProblemLine('https://x.com/1 | 제목');
  assert.equal(result.number, '');
  assert.equal(result.difficulty, '');
  assert.equal(result.deadline, '');
});

test('urlPlatformKey: 도메인으로 플랫폼을 판별한다', () => {
  assert.equal(urlPlatformKey('https://swexpertacademy.com/x'), 'swea');
  assert.equal(urlPlatformKey('https://school.programmers.co.kr/x'), 'pgs');
  assert.equal(urlPlatformKey('https://leetcode.com/problems/two-sum/'), 'leetcode');
  assert.equal(urlPlatformKey('https://www.codetree.ai/training-field/frequent-problems/problems/x'), 'ct');
  assert.equal(urlPlatformKey('https://acmicpc.net/problem/1000'), 'boj');
  assert.equal(urlPlatformKey('https://www.acmicpc.net/problem/1000'), 'boj');
  assert.equal(urlPlatformKey('https://boj.kr/1000'), 'boj');
  assert.equal(urlPlatformKey('https://www.jungol.co.kr/problem/1101?cursor=abc'), 'jungol');
  assert.equal(urlPlatformKey('https://notacmicpc.net/problem/1000'), null);
  assert.equal(urlPlatformKey('https://example.com/?url=www.codetree.ai'), null);
  assert.equal(urlPlatformKey('https://example.com/x'), null);
});

test('platformLabel: 사이트 이름을 플랫폼 라벨로 표시한다', () => {
  assert.equal(platformLabel('ct'), '코드트리');
  assert.equal(platformLabel('boj'), '백준');
  assert.equal(platformLabel('jungol'), '정올');
  assert.equal(platformLabel('leetcode'), 'LeetCode');
});

test('leetcodeSlugFromUrl: LeetCode 문제 URL에서 slug를 추출한다', () => {
  assert.equal(leetcodeSlugFromUrl('https://leetcode.com/problems/two-sum/'), 'two-sum');
  assert.equal(leetcodeSlugFromUrl('https://example.com/problems/two-sum/'), null);
  assert.equal(leetcodeSlugFromUrl('https://leetcode.com/contest/'), null);
});

test('parseLeetCodeProblem: GraphQL 응답에서 번호와 제목을 추출한다', () => {
  assert.deepEqual(
    parseLeetCodeProblem({ data: { question: { questionFrontendId: '1', title: 'Two Sum' } } }),
    { number: '1', title: 'Two Sum' },
  );
  assert.equal(parseLeetCodeProblem({ data: { question: null } }), null);
});

test('problemNumberFromUrl: 문제 링크에서 번호 또는 슬러그를 뽑는다', () => {
  assert.equal(problemNumberFromUrl('https://school.programmers.co.kr/learn/courses/30/lessons/12345'), '12345');
  assert.equal(problemNumberFromUrl('https://swexpertacademy.com/main/code/problem/problemDetail.do?contestProbId=1'), null);
  assert.equal(
    problemNumberFromUrl('https://www.codetree.ai/training-field/frequent-problems/problems/codetree-omakase'),
    'codetree-omakase',
  );
  assert.equal(problemNumberFromUrl('https://www.codetree.ai/frequent-problems/artistry/description'), 'artistry');
  assert.equal(problemNumberFromUrl('https://acmicpc.net/problem/16236'), '16236');
  assert.equal(problemNumberFromUrl('https://www.acmicpc.net/problem/1000?foo=1'), '1000');
  assert.equal(problemNumberFromUrl('https://boj.kr/1000'), '1000');
  assert.equal(problemNumberFromUrl('https://acmicpc.net/problem/status/1000'), null);
  assert.equal(problemNumberFromUrl('https://acmicpc.net/contest/problem/1234/1'), null);
  assert.equal(problemNumberFromUrl('https://jungol.co.kr/problem/1101?cursor=OCwzLDE='), '1101');
  assert.equal(problemNumberFromUrl('https://jungol.co.kr/problem/1101/'), '1101');
});

test('canonicalProblemUrl: 백준과 정올 링크를 정식 문제 주소로 통일한다', () => {
  assert.equal(canonicalProblemUrl('boj', 'https://www.acmicpc.net/problem/1000', '1000'), 'https://acmicpc.net/problem/1000');
  assert.equal(canonicalProblemUrl('boj', 'https://boj.kr/1000', '1000'), 'https://acmicpc.net/problem/1000');
  assert.equal(canonicalProblemUrl('jungol', 'https://www.jungol.co.kr/problem/1101?cursor=abc', '1101'), 'https://jungol.co.kr/problem/1101');
  assert.equal(canonicalProblemUrl('boj', 'https://acmicpc.net/x', ''), 'https://acmicpc.net/x');
  const pgs = 'https://school.programmers.co.kr/learn/courses/30/lessons/1';
  assert.equal(canonicalProblemUrl('pgs', pgs, '1'), pgs);
});

test('parseBojTitle: 문제 번호가 일치하는 페이지에서 엔티티를 푼 제목을 읽는다', () => {
  assert.equal(parseBojTitle('<title>1000번: A+B</title>', '1000'), 'A+B');
  assert.equal(parseBojTitle('<title>1번: Tom &amp; Jerry &#x3c;3&#62;</title>'), 'Tom & Jerry <3>');
  assert.equal(parseBojTitle('<title>Baekjoon Online Judge</title>', '1'), null);
  assert.equal(parseBojTitle('<title>1001번: A-B</title>', '1000'), null);
});

test('parseProgrammersTitle: <title> 태그에서 문제 제목만 뽑는다', () => {
  const html = '<html><head><title>코딩테스트 연습 - 짝수와 홀수 | 프로그래머스 스쿨</title></head></html>';
  assert.equal(parseProgrammersTitle(html), '짝수와 홀수');
});

test('parseProgrammersTitle: 형식이 안 맞으면(사이트 개편 등) null', () => {
  assert.equal(parseProgrammersTitle('<title>어떤 다른 페이지</title>'), null);
  assert.equal(parseProgrammersTitle(''), null);
});

test('weekDir / problemDir / problemPath', () => {
  assert.equal(weekDir(1), 'week-01');
  assert.equal(weekDir(12), 'week-12');
  assert.equal(problemDir('swea', '1859'), 'swea-1859');
  assert.equal(problemPath(1, 'pgs', '42627'), 'solutions/week-01/pgs-42627');
});

test('parseSolutionPath: 규칙에 맞는 경로를 해석한다', () => {
  const parsed = parseSolutionPath('solutions/week-01/swea-1859/JooeonLee/Solution.java');
  assert.deepEqual(parsed, {
    week: 1,
    weekDir: 'week-01',
    platform: 'swea',
    number: '1859',
    author: 'JooeonLee',
    file: 'Solution.java',
    dir: 'solutions/week-01/swea-1859/JooeonLee',
    problemDir: 'solutions/week-01/swea-1859',
  });
});

test('solutionRoot: 하이픈이 있는 코드트리 문제에서 풀이별 루트를 찾는다', () => {
  const dir = 'solutions/week-18/ct-codetree-omakase/codeforchoi';
  const flat = parseSolutionPath(`${dir}/Solution.java`);
  const nested = parseSolutionPath(`${dir}/v2/pkg/Main.java`);
  assert.equal(nested.platform, 'ct');
  assert.equal(nested.number, 'codetree-omakase');
  assert.equal(nested.file, 'v2/pkg/Main.java');
  assert.equal(solutionRoot(flat), dir);
  assert.equal(solutionRoot(nested), `${dir}/v2`);
});

test('parseSolutionPath: 규칙에 안 맞으면 null', () => {
  assert.equal(parseSolutionPath('solutions/week-1/swea-1859/JooeonLee/Solution.java'), null); // 주차가 2자리 아님
  assert.equal(parseSolutionPath('solutions/week-01/swea-1859/Solution.java'), null); // 작성자 폴더 없음
  assert.equal(parseSolutionPath('README.md'), null);
});

test('isSolutionFile: Java, Python, JavaScript 풀이 파일을 인정한다', () => {
  assert.equal(isSolutionFile('Solution.java'), true);
  assert.equal(isSolutionFile('Solution.py'), true);
  assert.equal(isSolutionFile('Solution.js'), true);
  assert.equal(isSolutionFile('Solution.ts'), false);
  assert.equal(isSolutionFile('Solution.js.md'), false);
  assert.equal(isSolutionFile('notes.md'), false);
});

test('checklistMarker: 폴더 경로별로 다른 마커를 만든다', () => {
  assert.notEqual(checklistMarker('solutions/week-01/pgs-1'), checklistMarker('solutions/week-01/pgs-2'));
  assert.ok(checklistMarker('solutions/week-01/pgs-1').includes('solutions/week-01/pgs-1'));
});

test('findProblemDirsByParentIssue: .problem.json의 parentIssue로 폴더를 찾는다', () => {
  const workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'algo-lib-test-'));
  try {
    const dirA = path.join(workspace, 'solutions/week-01/pgs-1');
    const dirB = path.join(workspace, 'solutions/week-01/pgs-2');
    const dirC = path.join(workspace, 'solutions/week-02/pgs-3');
    for (const d of [dirA, dirB, dirC]) fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(dirA, '.problem.json'), JSON.stringify({ issue: 11, parentIssue: 10 }));
    fs.writeFileSync(path.join(dirB, '.problem.json'), JSON.stringify({ issue: 12, parentIssue: 10 }));
    fs.writeFileSync(path.join(dirC, '.problem.json'), JSON.stringify({ issue: 21, parentIssue: 20 }));

    const found = findProblemDirsByParentIssue(workspace, 10).sort();
    assert.deepEqual(found, ['solutions/week-01/pgs-1', 'solutions/week-01/pgs-2']);
    assert.deepEqual(findProblemDirsByParentIssue(workspace, 20), ['solutions/week-02/pgs-3']);
    assert.deepEqual(findProblemDirsByParentIssue(workspace, 999), []);
  } finally {
    fs.rmSync(workspace, { recursive: true, force: true });
  }
});
