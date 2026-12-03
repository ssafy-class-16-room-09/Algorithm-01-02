import fs from 'node:fs';
import path from 'node:path';
import {
  REVIEW_MARKER,
  SOLUTION_VARIANT_RE,
  ensureLabels,
  isSolutionFile,
  parseSolutionPath,
  platformLabel,
  readProblemMeta,
  solutionRoot,
  upsertComment,
} from './lib.mjs';

function isSolutionEntry(entry) {
  return entry.isFile() && isSolutionFile(entry.name);
}

function hasMixedSolutionLayouts(workspace, dir, { direct, nested }) {
  if (direct && nested) return true;
  const memberPath = path.join(workspace, dir);
  if (!fs.existsSync(memberPath)) return false;

  // 이전 PR의 풀이도 포함해, 현재 체크아웃의 제출자 폴더를 확인한다.
  const entries = fs.readdirSync(memberPath, { withFileTypes: true });
  if (nested) return entries.some(isSolutionEntry);
  return entries.some((entry) => entry.isDirectory()
    && fs.readdirSync(path.join(memberPath, entry.name), { recursive: true, withFileTypes: true }).some(isSolutionEntry));
}

/**
 * PR에 담긴 파일들이 스터디 규칙을 지키는지 검사한다.
 *  - solutions/week-XX/{platform}-{번호}/{본인아이디}/ 아래에 풀이를 두는지
 *  - 남의 폴더를 건드리지는 않았는지
 *  - Java, Python 또는 JavaScript 풀이 파일이 실제로 들어 있는지
 * 풀이별 Java 컴파일 루트와 Python/JavaScript 파일 목록을 다음 스텝으로 넘긴다.
 */
export async function run({ github, context, core }) {
  const workspace = process.env.GITHUB_WORKSPACE || process.cwd();
  const { owner, repo } = context.repo;
  const pr = context.payload.pull_request;
  const author = pr.user.login;

  const files = await github.paginate(github.rest.pulls.listFiles, {
    owner,
    repo,
    pull_number: pr.number,
    per_page: 100,
  });

  const errors = [];
  const warnings = [];
  const dirs = new Set();
  const layouts = new Map();
  const pythonFiles = [];
  const javascriptFiles = [];
  const problems = new Map();
  let javaCount = 0;
  let pythonCount = 0;
  let javascriptCount = 0;

  for (const file of files) {
    const p = file.filename;
    if (file.status === 'removed') continue;

    // 문제 폴더 자체의 메타 파일은 워크플로가 만든 것이라 그대로 통과시킨다.
    if (/^solutions\/week-\d{2}\/[a-z]+-[A-Za-z0-9_-]+\/(README\.md|\.problem\.json)$/.test(p)) {
      warnings.push(`\`${p}\` — 문제 폴더 공용 파일을 수정했습니다. 의도한 변경인지 확인해 주세요.`);
      continue;
    }

    if (!p.startsWith('solutions/')) {
      warnings.push(`\`${p}\` — 풀이 폴더 밖의 파일입니다. 설정 변경이 아니라면 되돌려 주세요.`);
      continue;
    }

    const parsed = parseSolutionPath(p);
    if (!parsed) {
      errors.push(
        `\`${p}\` — 경로 규칙에 맞지 않습니다. \`solutions/week-01/leetcode-1/${author}/Solution.java\` 또는 \`solutions/week-01/leetcode-1/${author}/v1/Solution.java\` 형태여야 합니다.`,
      );
      continue;
    }

    if (parsed.author.toLowerCase() !== author.toLowerCase()) {
      errors.push(
        `\`${p}\` — 본인(\`${author}\`) 폴더가 아니라 \`${parsed.author}\` 폴더입니다. 다른 사람 풀이는 수정할 수 없습니다.`,
      );
      continue;
    }

    if (!isSolutionFile(p)) {
      warnings.push(`\`${p}\` — 지원하는 풀이 파일(\`.java\`, \`.py\`, \`.js\`)이 아닙니다. 메모라면 괜찮습니다.`);
      continue;
    }

    const root = solutionRoot(parsed);
    const nested = root !== parsed.dir;
    if (nested) {
      const variant = root.slice(parsed.dir.length + 1);
      if (!SOLUTION_VARIANT_RE.test(variant)) {
        errors.push(
          `\`${p}\` — 풀이 하위 폴더 이름(\`${variant}\`)에는 영문·숫자·\`.\`·\`_\`·\`-\`만 쓸 수 있습니다. (예: \`${parsed.dir}/v2/Solution.java\`)`,
        );
        continue;
      }
    }

    const layout = layouts.get(parsed.dir) ?? { direct: false, nested: false };
    if (nested) layout.nested = true;
    else layout.direct = true;
    layouts.set(parsed.dir, layout);

    if (p.endsWith('.java')) {
      javaCount += 1;
      dirs.add(root);
    } else if (p.endsWith('.py')) {
      pythonCount += 1;
      pythonFiles.push(p);
    } else if (p.endsWith('.js')) {
      javascriptCount += 1;
      javascriptFiles.push(p);
    }

    if (!problems.has(parsed.problemDir)) {
      problems.set(parsed.problemDir, readProblemMeta(workspace, parsed.problemDir));
    }
  }

  for (const [dir, layout] of layouts) {
    if (hasMixedSolutionLayouts(workspace, dir, layout)) {
      errors.push(
        `\`${dir}\`에 바로 둔 풀이와 하위 폴더 풀이가 함께 있습니다. 같은 문제의 풀이 파일은 본인 폴더에 모으거나 \`${dir}/v1/\` 같은 풀이별 폴더에 나누어 주세요.`,
      );
    }
  }

  if (javaCount === 0 && pythonCount === 0 && javascriptCount === 0 && errors.length === 0) {
    warnings.push('제출된 Java, Python 또는 JavaScript 풀이 파일이 없습니다. 풀이 PR이 맞는지 확인해 주세요.');
  }

  // 라벨 정리: 이 PR이 다루는 주차 / 플랫폼 / 문제를 붙여 둔다.
  const labels = new Set();
  const problemLabels = new Set();
  for (const [dirPath, meta] of problems) {
    const parsed = parseSolutionPath(`${dirPath}/${author}/Solution.java`);
    if (parsed) labels.add(parsed.weekDir);
    if (meta?.platformLabel) labels.add(meta.platformLabel);
    else if (parsed) labels.add(platformLabel(parsed.platform));
    // Projects의 Slice by 는 필드 값만 쪼갠다. 제목 텍스트로는 안 되므로
    // 문제별로 PR을 모아 보려면 PR 자신이 문제 라벨을 들고 있어야 한다.
    // 경로에서 유도하니 사람이 제목을 어떻게 쓰든 어긋나지 않는다.
    if (parsed) {
      const problemLabel = `${parsed.platform}-${parsed.number}`;
      labels.add(problemLabel);
      problemLabels.add(problemLabel);
    }
  }
  if (labels.size) {
    const labelStyle = (name) => {
      if (name.startsWith('week-')) return { color: '5319e7', description: '스터디 주차' };
      if (problemLabels.has(name)) return { color: 'fbca04', description: '문제' };
      return { color: 'c2e0c6', description: '문제 출처' };
    };
    await ensureLabels({
      github,
      context,
      labels: [...labels].map((name) => ({ name, ...labelStyle(name) })),
    });
    await github.rest.issues.addLabels({
      owner,
      repo,
      issue_number: pr.number,
      labels: [...labels],
    });
  }

  core.setOutput('dirs', [...dirs].join(' '));
  core.setOutput('has_errors', errors.length > 0 ? 'true' : 'false');
  core.setOutput('java_count', String(javaCount));
  core.setOutput('python_count', String(pythonCount));
  core.setOutput('python_files', pythonFiles.join('\n'));
  core.setOutput('javascript_count', String(javascriptCount));
  core.setOutput('javascript_files', javascriptFiles.join('\n'));

  // 검사 결과를 PR에 고정 댓글로 남긴다. 컴파일 결과는 다음 스텝에서 덧붙인다.
  const linked = [...problems.entries()]
    .map(([dirPath, meta]) =>
      meta
        ? `- ${meta.platformLabel} ${meta.number} · ${meta.title} → 이슈 #${meta.issue}`
        : `- \`${dirPath}\` (등록 이슈를 찾지 못했습니다)`,
    )
    .join('\n');

  const state = {
    errors,
    warnings,
    linked,
    javaCount,
    pythonCount,
    javascriptCount,
    dirs: [...dirs],
    pythonFiles,
    javascriptFiles,
    issues: [...problems.values()].filter(Boolean).map((m) => m.issue),
  };
  fs.writeFileSync(path.join(workspace, 'check-state.json'), JSON.stringify(state, null, 2));

  if (errors.length) {
    await upsertComment({
      github,
      context,
      issue_number: pr.number,
      marker: REVIEW_MARKER,
      body: [
        '## ❌ 제출 규칙 검사 실패',
        '',
        ...errors.map((e) => `- ${e}`),
        warnings.length ? `\n<details><summary>참고 사항 ${warnings.length}건</summary>\n\n${warnings.map((w) => `- ${w}`).join('\n')}\n\n</details>` : '',
      ].join('\n'),
    });
    core.setFailed('제출 경로 규칙 위반');
  }
}

/** Java 컴파일과 Python/JavaScript 문법 검사 후 최종 리포트를 남긴다. */
export async function report({ github, context, core }) {
  const workspace = process.env.GITHUB_WORKSPACE || process.cwd();
  const statePath = path.join(workspace, 'check-state.json');
  if (!fs.existsSync(statePath)) return;
  const state = JSON.parse(fs.readFileSync(statePath, 'utf8'));

  const javaOk = state.javaCount === 0 || process.env.JAVA_COMPILE_RESULT === 'success';
  const pythonOk = state.pythonCount === 0 || process.env.PYTHON_COMPILE_RESULT === 'success';
  const javascriptOk = state.javascriptCount === 0 || process.env.JAVASCRIPT_COMPILE_RESULT === 'success';
  const compileOk = javaOk && pythonOk && javascriptOk;
  const javaCompileLog = (process.env.JAVA_COMPILE_LOG || '').trim();
  const pythonCompileLog = (process.env.PYTHON_COMPILE_LOG || '').trim();
  const javascriptCompileLog = (process.env.JAVASCRIPT_COMPILE_LOG || '').trim();
  const validationLines = [
    state.javaCount > 0 ? `- Java 컴파일: ${javaOk ? '✅ 통과' : '❌ 실패'}` : '',
    state.pythonCount > 0 ? `- Python 문법 검사: ${pythonOk ? '✅ 통과' : '❌ 실패'}` : '',
    state.javascriptCount > 0 ? `- JavaScript 문법 검사: ${javascriptOk ? '✅ 통과' : '❌ 실패'}` : '',
  ].filter(Boolean);

  const body = [
    compileOk ? '## ✅ 제출 검사 통과' : '## ❌ 풀이 검사 실패',
    '',
    `- 경로 규칙: ✅ 통과 (Java ${state.javaCount}개, Python ${state.pythonCount}개, JavaScript ${state.javascriptCount}개)`,
    ...validationLines,
    '',
    state.linked ? `### 연결된 문제\n\n${state.linked}` : '',
    !javaOk && javaCompileLog
      ? `\n<details open><summary>javac 출력</summary>\n\n\`\`\`\n${javaCompileLog.slice(0, 8000)}\n\`\`\`\n\n</details>`
      : '',
    !pythonOk && pythonCompileLog
      ? `\n<details open><summary>Python 문법 검사 출력</summary>\n\n\`\`\`\n${pythonCompileLog.slice(0, 8000)}\n\`\`\`\n\n</details>`
      : '',
    !javascriptOk && javascriptCompileLog
      ? `\n<details open><summary>JavaScript 문법 검사 출력</summary>\n\n\`\`\`\n${javascriptCompileLog.slice(0, 8000)}\n\`\`\`\n\n</details>`
      : '',
    state.warnings.length
      ? `\n<details><summary>참고 사항 ${state.warnings.length}건</summary>\n\n${state.warnings.map((w) => `- ${w}`).join('\n')}\n\n</details>`
      : '',
    '',
    compileOk ? '리뷰어 승인 후 머지하면 이슈 체크리스트가 자동으로 갱신됩니다.' : '',
  ]
    .filter(Boolean)
    .join('\n');

  await upsertComment({
    github,
    context,
    issue_number: context.payload.pull_request.number,
    marker: REVIEW_MARKER,
    body,
  });

  if (!compileOk) core.setFailed('풀이 검사 실패');
}
