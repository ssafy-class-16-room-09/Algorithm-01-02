# 스터디 규칙

## 제출 흐름 (fork 없이 origin 브랜치 + PR)

스터디원 전원이 이 레포의 콜라보레이터라 **fork가 필요 없습니다.** 아래 흐름으로 진행하세요.

1. `main`에서 새 브랜치를 만듭니다. (브랜치명 규칙은 아래 "브랜치" 참고)
2. `solutions/week-{2자리}/{플랫폼}-{번호}/{내 GitHub 아이디}/` 아래에 풀이를 커밋합니다. (경로 규칙은 "제출 경로" 참고)
3. 같은 레포 안에서(포크 아님) PR을 엽니다. `base: main` ← `compare: 내 브랜치`.
4. PR을 열면 `submission-check.yml`이 경로 규칙을 확인하고 Java는 컴파일, Python과 JavaScript는 문법을 검사합니다.
5. 리뷰어 1명 이상 승인 후 머지합니다. (아래 "리뷰" 참고)
6. 머지되면 `submission-merged.yml`이 자동으로 문제 이슈의 제출 체크리스트에서 본인 항목을 체크하고,
   전원 체크되면 이슈를 닫고, README 현황판을 갱신합니다.

fork에서 PR을 열면 GitHub 보안 정책상 `GITHUB_TOKEN`이 강제로 read-only로 격하되어
체크리스트 댓글·현황판 갱신 같은 자동화가 조용히 실패합니다. 반드시 이 레포 안에서 브랜치를 만드세요.

## 브랜치

```
solve/{주차}-{플랫폼}-{문제번호}-{내아이디}
예) solve/week-01-swea-1859-codeforchoi
```

## 커밋 메시지

```
solve: SWEA 1859 백만 장자 프로젝트
fix: SWEA 1859 오버플로 수정
docs: 스터디 규칙 정리
```

## 제출 경로

```
solutions/week-{2자리}/{플랫폼}-{문제번호 또는 슬러그}/{내 GitHub 아이디}/{파일명}.{java,py,js}
```

| 플랫폼 | 접두사 | 예시 |
| --- | --- | --- |
| SWEA | `swea` | `solutions/week-01/swea-1859/codeforchoi/Solution.java` |
| 프로그래머스 | `pgs` | `solutions/week-01/pgs-12945/codeforchoi/Solution.java` |
| LeetCode | `leetcode` | `solutions/week-01/leetcode-1/codeforchoi/Solution.js` |
| 코드트리 | `ct` | `solutions/week-01/ct-codetree-omakase/codeforchoi/Solution.java` |
| 백준 | `boj` | `solutions/week-01/boj-16236/codeforchoi/Main.java` |
| 정올 | `jungol` | `solutions/week-01/jungol-1101/codeforchoi/Main.java` |

코드트리는 번호를 비워 두면 링크의 슬러그(`.../problems/codetree-omakase` → `codetree-omakase`)를 식별자로 씁니다.
백준·정올에서 Java 풀이의 클래스명이 `Main`이면 파일 이름을 `Main.java`로 두세요. Python은 `Solution.py`, JavaScript는 `Solution.js`를 권장합니다.

여러 파일로 나눠도 됩니다. 본인 폴더 안이기만 하면 됩니다.

```
solutions/week-02/pgs-42586/codeforchoi/
├── Solution.java
├── Truck.java
└── NOTE.md        ← 풀이 메모도 환영
```

### 한 문제에 풀이 여러 개 내기

접근을 여러 개(완전탐색 → 최적화, 1차 풀이 → 리팩터링 등) 남기고 싶으면
본인 폴더 아래에 **풀이별 하위 폴더**를 만드세요. Java는 풀이별 하위 폴더마다 따로 컴파일하므로
`Solution` 클래스명이 겹쳐도 괜찮습니다.

```
solutions/week-02/pgs-42586/codeforchoi/
├── v1/
│   └── Solution.java     ← 완전탐색
├── v2/
│   ├── Solution.java     ← 스택 최적화
│   └── NOTE.md
└── bfs/
    └── Solution.java
```

- 하위 폴더 이름은 자유지만 영문·숫자·`.`·`_`·`-`만 씁니다 (공백 불가).
- 하위 폴더를 **안 쓰면** 예전처럼 본인 폴더 전체가 풀이 하나입니다. 두 방식을 섞지 마세요.
- 현황판·체크리스트에서는 풀이를 몇 개 냈든 "제출함"으로 한 번만 집계됩니다.
- 나중에 풀이를 추가할 때도 같은 방식으로 PR을 새로 열면 됩니다.

## 자동 검사에서 막히는 경우

| 메시지 | 원인 | 해결 |
| --- | --- | --- |
| 경로 규칙에 맞지 않습니다 | 폴더 구조가 다름 | `solutions/week-01/swea-1859/{아이디}/파일.java` 또는 `{아이디}/v1/파일.java` 형태로 맞추세요 |
| 본인 폴더가 아닙니다 | 폴더명 오타, 대소문자 | GitHub 아이디와 정확히 같게 (검사는 대소문자 무시) |
| 컴파일 실패 | javac 오류 | PR 댓글의 `javac 출력`을 확인하세요 (Java 17) |
| 문법 검사 실패 | Python 또는 JavaScript 문법 오류 | PR 댓글의 `py_compile` 또는 `node --check` 출력을 확인하세요 (Python 3, Node.js 24) |
| 제출된 풀이 파일이 없습니다 | `.java`, `.py`, `.js` 풀이 파일이 없음 | 문서 PR이면 무시해도 됩니다 |

## 리뷰

- 리뷰어 1명 이상 승인 후 머지합니다.
- 정답 여부보다 **읽기 쉬운 코드 / 복잡도 / 다른 접근**에 집중해서 리뷰합니다.
- 리뷰 코멘트는 질문형으로: "여기 왜 `long`을 쓰셨나요?" > "`long` 쓰세요"

## 한 이슈에 문제 여러 개 등록하기 (주차 이슈 + 하위 이슈)

이슈 폼의 `문제 목록`에 한 줄에 문제 하나씩, `|`로 구분해서 여러 줄을 입력하면 한 번에 여러 문제를 등록합니다.

```
링크 | 제목(선택) | 번호(선택) | 난이도(선택) | 마감일(선택)
```

- 이 이슈가 **주차 이슈(부모)**가 되고, 문제마다 **하위 이슈(자식)**를 새로 만들어
  [Sub-issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/adding-sub-issues) API로 연결합니다.
  실제 풀이 폴더/README/제출 체크리스트는 전부 하위 이슈 쪽에 달립니다.
- 플랫폼은 링크 도메인(`swexpertacademy.com` / `programmers.co.kr` / `leetcode.com` / `codetree.ai` / `acmicpc.net`·`boj.kr` / `jungol.co.kr`)으로 자동 판별합니다. 다른 도메인이면 등록이 실패합니다.
- SWEA 번호는 직접 입력합니다. 프로그래머스·백준·정올은 링크에서 번호를, 코드트리는 링크에서 문제 슬러그를 가져옵니다(추출 실패 시 직접 입력). LeetCode는 API에서 번호를 가져옵니다.
  - 백준 대회 전용 링크(`/contest/problem/{대회}/{순번}`)는 전체 문제 번호가 아니라서 번호를 직접 적어야 합니다.
  - 백준·정올 링크는 정식 주소(`https://acmicpc.net/problem/{번호}`, `https://jungol.co.kr/problem/{번호}`)로 바꿔서 저장합니다. `www.`·`boj.kr` 단축 주소·정올의 `?cursor=...` 는 떼어 냅니다.
- **프로그래머스·백준·LeetCode는 링크 한 줄로 등록할 수 있습니다.** 프로그래머스·백준은 문제 페이지의 `<title>`에서, LeetCode는 API에서 제목을 가져옵니다.
  제목 조회가 실패하면 직접 입력해 주세요. LeetCode에서 번호 조회도 실패했다면 제목과 번호를 모두 입력하거나 이슈를 수정해 다시 시도하세요.
  SWEA·코드트리·정올은 제목을 직접 입력합니다. 예) `https://jungol.co.kr/problem/1101 | 신기한 수열`
- 난이도는 자동으로 채우지 않습니다. 백준 티어(solved.ac)는 API가 봇 차단(Cloudflare) 상태라 쓰지 않으니, 필요하면 `난이도` 칸에 직접 적어 주세요.
- 하위 이슈는 전원이 제출하면 자동으로 닫히고, 주차 이슈에 연결된 하위 이슈가 모두 닫히면 주차 이슈도 자동으로 닫힙니다.
- 같은 주차·플랫폼·번호 조합을 다른 주차 이슈에서 이미 등록했다면 등록이 거부됩니다.
- 하위 이슈에는 `problem` 라벨을 붙이지 않습니다 (`sub-problem` 라벨을 대신 씁니다). 등록 워크플로가 `problem` 라벨이나
  `### 문제 목록` 문구로 "처리해야 할 주차 이슈"를 가려내는데, 하위 이슈까지 걸리면 자기 자신을 잘못 재등록하려 들기 때문입니다.

## 이슈 본문을 고쳤는데 반영이 안 될 때

문제 등록 워크플로는 이슈 `edited` 이벤트에도 다시 실행됩니다.
Actions 탭 → `문제 등록` 워크플로에서 실패 로그를 확인하세요.
같은 줄을 그대로 두면 기존 하위 이슈를 재사용합니다(새로 만들지 않음).
줄을 지우면 그 문제의 폴더가 비어 있을 때만 자동으로 지우고 하위 이슈도 닫습니다(사유: 계획 취소).
이미 제출된 풀이가 있으면 폴더는 그대로 두고 댓글로 알려 드립니다.

## 잘못 만든 이슈는 삭제하지 말고 편집으로 취소하세요

워크플로는 이슈 `opened`/`edited`/`reopened`에만 반응하고 **`deleted`(이슈 삭제)는 처리하지 않습니다.**
그래서 이슈를 삭제하면:

- 주차 이슈(부모)를 삭제 → 그 이슈가 만든 하위 이슈들은 부모 링크만 끊긴 채 그대로 남고, 폴더도 지워지지 않습니다.
- 문제 이슈(자식)를 삭제 → 그 문제 폴더가 더 이상 존재하지 않는 이슈 번호를 참조한 채 그대로 남습니다.

즉 삭제로는 아무것도 자동 정리되지 않습니다. 잘못 등록한 문제를 취소하려면 **주차 이슈를 삭제하지 말고, 본문의 `문제 목록`에서 해당 줄을 지우고 저장**하세요.
바로 위에서 설명한 자동 정리(제출물 없으면 폴더 삭제 + 하위 이슈 자동 닫힘)가 그 경로로만 동작합니다.

## 워크플로를 손볼 때

| 파일 | 역할 |
| --- | --- |
| `.github/workflows/problem-register.yml` | 이슈 → 문제 폴더 생성, 체크리스트 댓글 |
| `.github/workflows/submission-check.yml` | PR → 경로 규칙, Java 컴파일, Python·JavaScript 문법 검사 |
| `.github/workflows/submission-merged.yml` | 머지 → 체크리스트 체크, 현황판 갱신 |
| `.github/scripts/lib.mjs` | 경로 파싱, 이슈 폼 파싱, 댓글 upsert 등 공통 로직 |
| `.github/scripts/build-leaderboard.mjs` | `solutions/`를 훑어 README 현황판 생성 |
| `.github/scripts/mock-github.mjs` | 테스트용 GitHub API 모킹 (실제 서비스 코드 아님) |
| `.github/scripts/*.test.mjs` | 공통 로직, 문제 등록, 제출 검사, 머지 처리, 현황판 테스트 |

스크립트는 의존성 없이 `actions/github-script`가 주입하는 `github` / `context` / `core`만 사용합니다.
`npm install` 없이 그대로 돌아갑니다. 테스트도 Node 내장 `node:test`만 써서 별도 설치가 필요 없습니다 (Node 20+).

로컬에서 현황판만 다시 만들어 보려면:

```bash
node .github/scripts/build-leaderboard.mjs
```

`register-problem.mjs`/`on-merged.mjs`를 고쳤다면 테스트부터 돌려보세요 (특히 `register-problem.mjs`는
실제 GitHub 이슈를 만들고 닫고 폴더를 지우는 로직이라, 모킹된 테스트로 회귀를 잡는 게 중요합니다):

```bash
node --test .github/scripts/*.test.mjs
```
