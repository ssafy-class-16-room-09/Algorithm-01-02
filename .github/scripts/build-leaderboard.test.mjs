import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, test } from 'node:test';

const SCRIPT = fileURLToPath(new URL('./build-leaderboard.mjs', import.meta.url));

let workspace;

beforeEach(() => {
  workspace = fs.mkdtempSync(path.join(os.tmpdir(), 'algo-leaderboard-test-'));
  const dir = path.join(workspace, 'solutions/week-01/pgs-111');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(
    path.join(dir, '.problem.json'),
    JSON.stringify({ issue: 17, platformLabel: '프로그래머스', number: '111', title: 'A', url: 'https://x.com' }),
  );
  fs.mkdirSync(path.join(dir, 'alice'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'alice', 'Solution.java'), 'class Solution {}');
  fs.mkdirSync(path.join(dir, 'bob'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'bob', 'Solution.py'), 'class Solution:\n    pass\n');
  fs.writeFileSync(path.join(workspace, 'README.md'), '# test\n');
});

afterEach(() => {
  fs.rmSync(workspace, { recursive: true, force: true });
});

function runBuild(env) {
  const result = spawnSync(process.execPath, [SCRIPT], {
    env: { ...process.env, GITHUB_WORKSPACE: workspace, ...env },
    encoding: 'utf8',
  });
  assert.equal(result.status, 0, result.stderr);
  return fs.readFileSync(path.join(workspace, 'README.md'), 'utf8');
}

test('GITHUB_REPOSITORY가 있으면 이슈 번호를 클릭 가능한 마크다운 링크로 만든다', () => {
  const readme = runBuild({ GITHUB_REPOSITORY: 'owner/repo' });
  assert.match(readme, /\[#17\]\(https:\/\/github\.com\/owner\/repo\/issues\/17\)/);
});

test('GITHUB_REPOSITORY가 없으면(로컬 실행) "#N" 텍스트로만 표시한다', () => {
  const env = { ...process.env, GITHUB_WORKSPACE: workspace };
  delete env.GITHUB_REPOSITORY;
  const result = spawnSync(process.execPath, [SCRIPT], { env, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  const readme = fs.readFileSync(path.join(workspace, 'README.md'), 'utf8');
  assert.match(readme, /\|\s*#17\s*\|/);
});

test('Java 풀이만 있는 작성자를 제출자로 집계한다', () => {
  fs.rmSync(path.join(workspace, 'solutions/week-01/pgs-111/bob'), { recursive: true, force: true });
  const readme = runBuild({ GITHUB_REPOSITORY: 'owner/repo' });
  assert.match(readme, /@alice/);
  assert.doesNotMatch(readme, /@bob/);
});

test('Python 풀이만 있는 작성자도 제출자로 집계한다', () => {
  fs.rmSync(path.join(workspace, 'solutions/week-01/pgs-111/alice'), { recursive: true, force: true });
  const readme = runBuild({ GITHUB_REPOSITORY: 'owner/repo' });
  assert.match(readme, /@bob/);
  assert.doesNotMatch(readme, /@alice/);
});

test('JavaScript만 제출한 작성자도 집계하고 같은 문제의 여러 언어는 중복 집계하지 않는다', () => {
  const dir = path.join(workspace, 'solutions/week-01/pgs-111');
  fs.mkdirSync(path.join(dir, 'carol'));
  fs.writeFileSync(path.join(dir, 'carol', 'Solution.js'), 'function solution() {}');
  fs.writeFileSync(path.join(dir, 'alice', 'Solution.js'), 'function solution() {}');
  fs.mkdirSync(path.join(dir, 'dave'));
  fs.writeFileSync(path.join(dir, 'dave', 'notes.md'), '# 메모');

  const readme = runBuild({ GITHUB_REPOSITORY: 'owner/repo' });
  for (const author of ['alice', 'bob', 'carol']) {
    assert.match(readme, new RegExp(`@${author}.*\\| 1 / 1 \\| 100%`));
  }
  assert.doesNotMatch(readme, /@dave/);
  assert.match(readme, /\| 3 \|/);
});

test('풀이별 하위 폴더는 작성자마다 한 번 집계하고 메모 폴더는 제외한다', () => {
  const dir = path.join(workspace, 'solutions/week-18/ct-codetree-omakase');
  for (const file of [
    'alice/v1/Solution.java', 'alice/v2/Solution.java', 'bob/bfs/Solution.py',
    'carol/dp/Solution.js', 'dave/v1/NOTE.md',
  ]) {
    const filename = path.join(dir, file);
    fs.mkdirSync(path.dirname(filename), { recursive: true });
    fs.writeFileSync(filename, '');
  }

  const readme = runBuild({ GITHUB_REPOSITORY: 'owner/repo' });
  assert.match(readme, /ct-codetree-omakase[^\n]*\| 3 \|/);
  assert.match(readme, /@alice.*\| 2 \/ 2 \| 100%/);
  assert.match(readme, /@bob.*\| 2 \/ 2 \| 100%/);
  assert.match(readme, /@carol.*\| 1 \/ 2 \| 50%/);
  assert.doesNotMatch(readme, /@dave/);
});
