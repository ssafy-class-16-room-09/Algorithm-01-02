# 알고리즘 스터디

문제 링크를 이슈로 등록하면(여러 개 한 번에 가능), 문제마다 하위 이슈가 자동으로 만들어지고
풀이 폴더 생성부터 제출 검사·현황 집계까지 GitHub Actions가 처리합니다.

- 플랫폼: SWEA, 프로그래머스, LeetCode, 백준, 코드트리, 정올
- 언어: Java, Python, JavaScript
- 구조: 주차별 폴더

## 어떻게 돌아가나요

```
① 문제 등록 (Issue)              ② 풀이 제출 (PR)              ③ 머지
──────────────────────          ─────────────────────────    ──────────────────────
주차 이슈에 링크 입력       →    solutions/week-01/           →  그 문제의 하위 이슈 체크리스트 체크
(한 줄에 하나, 여러 개 가능)       swea-1859/{내아이디}/           전원 제출 시 하위 이슈 자동 닫힘
   ↓ 자동                             ↓ 자동                        ↓ 자동
문제마다 하위 이슈 생성           경로 규칙 검사                 README 현황판 갱신
(Sub-issues로 주차 이슈에 연결)    Java/Python/JavaScript 검사    하위 이슈 전부 닫히면
문제별 폴더 + README 생성        주차/플랫폼 라벨 부여            주차 이슈도 자동 닫힘
문제별 제출 체크리스트 댓글
```

## 참여 방법

### 1. 문제 등록 (누구나)

[Issues → New issue → 📌 알고리즘 문제 등록](../../issues/new?template=problem.yml)에서
`주차`와 `문제 목록`을 입력하고 등록합니다. `문제 목록`은 한 줄에 문제 하나, `|`로 구분해서 여러 개를 한 번에 등록할 수 있습니다.

```
링크 | 제목(선택) | 번호(선택) | 난이도(선택) | 마감일(선택)
```

> 플랫폼은 링크 도메인으로 자동 판별합니다.
> 프로그래머스·백준·정올은 링크에서 문제 번호를, 코드트리는 링크에서 문제 슬러그를 추출합니다. LeetCode는 API에서 번호를 가져옵니다.
> 프로그래머스·백준·LeetCode는 제목도 자동으로 가져오므로 링크 한 줄로 등록할 수 있습니다. 자동 조회가 실패하면 제목을 직접 입력하세요.
> SWEA는 제목과 번호를, 코드트리·정올은 제목을 직접 입력하세요. 백준 대회 전용 링크는 문제 번호도 직접 입력해야 합니다.

이 이슈가 **주차 이슈(부모)**가 되고, 문제마다 **하위 이슈(자식)**가 하나씩 만들어져
[Sub-issues](https://docs.github.com/en/issues/tracking-your-work-with-issues/using-issues/adding-sub-issues)로 연결됩니다.
잠시 뒤 각 하위 이슈에 문제 폴더 경로와 참여 방법이 댓글로 달립니다.

### 2. 풀이 제출

```bash
git switch main && git pull
git switch -c solve/week-01-swea-1859-내아이디

mkdir -p solutions/week-01/swea-1859/내아이디
# Solution.java, Solution.py 또는 Solution.js 작성

git add . && git commit -m "solve: SWEA 1859 백만 장자 프로젝트"
git push -u origin HEAD
```

PR을 열면 봇이 경로 규칙과 컴파일·문법을 검사하고 결과를 댓글로 남깁니다.

### 3. 리뷰 & 머지

리뷰어 승인 후 머지하면 해당 문제의 하위 이슈 체크리스트에 자동으로 체크되고,
전원이 제출하면 그 하위 이슈가 닫힙니다. 주차 이슈에 연결된 하위 이슈가 모두 닫히면
주차 이슈도 자동으로 닫힙니다.

## 디렉터리 규칙

```
solutions/
└── week-01/
    └── swea-1859/                ← {플랫폼}-{문제번호 또는 슬러그}
        ├── .problem.json         ← 워크플로가 생성 (건드리지 마세요)
        ├── README.md             ← 워크플로가 생성
        ├── codeforchoi/
        │   ├── v1/Solution.java  ← 여러 풀이를 제출할 때는 풀이별 하위 폴더 사용
        │   └── v2/Solution.java
        └── another-member/
            └── Solution.py      ← 풀이 하나는 제출자 폴더에 바로 작성
```

- 플랫폼 접두사는 SWEA `swea`, 프로그래머스 `pgs`, LeetCode `leetcode`, 백준 `boj`, 코드트리 `ct`, 정올 `jungol`입니다.
- 코드트리는 문제 번호 자리에 링크의 슬러그를 쓸 수 있습니다. 예시는 `ct-codetree-omakase`입니다.
- 권장 파일명은 `Solution.java`, `Solution.py`, `Solution.js`입니다. 백준·정올에서 Java 클래스명이 `Main`이면 `Main.java`를 사용합니다.
- 한 문제에 여러 풀이를 제출할 때는 `v1`, `v2`, `bfs`처럼 풀이별 하위 폴더를 만듭니다. 하위 폴더의 Java 풀이는 각각 컴파일하며, 제출 현황에는 한 번만 집계됩니다.
- Java는 컴파일하고 Python과 JavaScript는 문법 오류가 없는지 검사합니다.
- JavaScript는 Node.js 24에서 `node --check Solution.js`로 검사합니다. 풀이 실행이나 정답 검증은 수행하지 않습니다.
- 폴더 이름은 **본인 GitHub 아이디**와 정확히 같아야 합니다. 다르면 PR 검사에서 막힙니다.

자세한 규칙은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고하세요.

## 스터디원 관리

[`.github/study-members.yml`](.github/study-members.yml)에 GitHub 아이디를 추가하면
다음 문제부터 체크리스트에 포함됩니다. 파일을 지우면 레포 콜라보레이터 목록을 대신 사용합니다.

## 📊 스터디 현황

<!-- algo-study:board:start -->

> 마지막 갱신: 2026-12-10 · 등록된 문제 53개

### 🏆 제출 순위

| 순위 | 스터디원 | 푼 문제 | 진행률 |
| --- | --- | --- | --- |
| 🥇 | [@codeforchoi](https://github.com/codeforchoi) | 39 / 53 | 74% |
| 🥈 | [@algoORgoal](https://github.com/algoORgoal) | 6 / 53 | 11% |

### 📚 주차별 문제

<details open>
<summary><b>week-19</b> (3문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [백준 1697 · 숨바꼭질](https://acmicpc.net/problem/1697) | [#136](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/136) | 0 | - |
| [백준 4179 · 불!](https://acmicpc.net/problem/4179) | [#138](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/138) | 0 | - |
| [백준 7576 · 토마토](https://acmicpc.net/problem/7576) | [#137](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/137) | 0 | - |

</details>

<details>
<summary><b>week-18</b> (4문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [백준 1244 · 스위치 켜고 끄기](https://acmicpc.net/problem/1244) | [#129](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/129) | 2 | [@algoORgoal](https://github.com/algoORgoal), [@codeforchoi](https://github.com/codeforchoi) |
| [백준 13335 · 트럭](https://acmicpc.net/problem/13335) | [#130](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/130) | 2 | [@algoORgoal](https://github.com/algoORgoal), [@codeforchoi](https://github.com/codeforchoi) |
| [백준 14503 · 로봇 청소기](https://acmicpc.net/problem/14503) | [#131](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/131) | 0 | - |
| [백준 20055 · 컨베이어 벨트 위의 로봇](https://acmicpc.net/problem/20055) | [#132](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/132) | 0 | - |

</details>

<details>
<summary><b>week-17</b> (3문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 12913 · 땅따먹기](https://school.programmers.co.kr/learn/courses/30/lessons/12913) | [#114](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/114) | 0 | - |
| [프로그래머스 43238 · 입국심사](https://school.programmers.co.kr/learn/courses/30/lessons/43238) | [#116](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/116) | 0 | - |
| [프로그래머스 81302 · 거리두기 확인하기](https://school.programmers.co.kr/learn/courses/30/lessons/81302) | [#115](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/115) | 0 | - |

</details>

<details>
<summary><b>week-16</b> (3문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 12915 · 문자열 내 마음대로 정렬하기](https://school.programmers.co.kr/learn/courses/30/lessons/12915) | [#110](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/110) | 0 | - |
| [프로그래머스 42888 · 오픈채팅방](https://school.programmers.co.kr/learn/courses/30/lessons/42888) | [#111](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/111) | 0 | - |
| [프로그래머스 67258 · 보석 쇼핑](https://school.programmers.co.kr/learn/courses/30/lessons/67258) | [#112](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/112) | 0 | - |

</details>

<details>
<summary><b>week-15</b> (3문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 131704 · 택배상자](https://school.programmers.co.kr/learn/courses/30/lessons/131704) | [#105](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/105) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 169199 · 리코쳇 로봇](https://school.programmers.co.kr/learn/courses/30/lessons/169199) | [#106](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/106) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 178871 · 달리기 경주](https://school.programmers.co.kr/learn/courses/30/lessons/178871) | [#104](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/104) | 1 | [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-14</b> (3문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 12982 · 예산](https://school.programmers.co.kr/learn/courses/30/lessons/12982) | [#92](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/92) | 2 | [@algoORgoal](https://github.com/algoORgoal), [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 17680 · [1차] 캐시](https://school.programmers.co.kr/learn/courses/30/lessons/17680) | [#94](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/94) | 2 | [@algoORgoal](https://github.com/algoORgoal), [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 42883 · 큰 수 만들기](https://school.programmers.co.kr/learn/courses/30/lessons/42883) | [#93](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/93) | 1 | [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-13</b> (1문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 12905 · 가장 큰 정사각형 찾기](https://school.programmers.co.kr/learn/courses/30/lessons/12905) | [#87](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/87) | 1 | [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-12</b> (4문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [LeetCode 847 · Shortest Path Visiting All Nodes](https://leetcode.com/problems/shortest-path-visiting-all-nodes/description/) | [#79](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/79) | 0 | - |
| [프로그래머스 12900 · 2 x n 타일링](https://school.programmers.co.kr/learn/courses/30/lessons/12900) | [#77](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/77) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 12902 · 3 x n 타일링](https://school.programmers.co.kr/learn/courses/30/lessons/12902) | [#84](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/84) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 468373 · 바이러스 파이프](https://school.programmers.co.kr/learn/courses/30/lessons/468373) | [#78](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/78) | 1 | [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-11</b> (4문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 12981 · 영어 끝말잇기](https://school.programmers.co.kr/learn/courses/30/lessons/12981) | [#73](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/73) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 42577 · 전화번호 목록](https://school.programmers.co.kr/learn/courses/30/lessons/42577) | [#72](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/72) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 42885 · 구명보트](https://school.programmers.co.kr/learn/courses/30/lessons/42885) | [#74](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/74) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 64064 · 불량 사용자](https://school.programmers.co.kr/learn/courses/30/lessons/64064) | [#75](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/75) | 1 | [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-10</b> (3문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 132266 · 부대복귀](https://school.programmers.co.kr/learn/courses/30/lessons/132266) | [#66](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/66) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 62050 · 지형 이동](https://school.programmers.co.kr/learn/courses/30/lessons/62050) | [#67](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/67) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 72413 · 합승 택시 요금](https://school.programmers.co.kr/learn/courses/30/lessons/72413) | [#68](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/68) | 0 | - |

</details>

<details>
<summary><b>week-09</b> (1문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 181188 · 요격 시스템](https://school.programmers.co.kr/learn/courses/30/lessons/181188) | [#61](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/61) | 1 | [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-08</b> (1문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 12978 · 배달](https://school.programmers.co.kr/learn/courses/30/lessons/12978?gad_source=1&gad_campaignid=23037984604&gbraid=0AAAAAC_c4nD7uztE9gmhbCZD_3M8KMJfj&gclid=CjwKCAjwqonVBhA4EiwA9wYJ3ZOdskP0Cyg-WxkUKB58tx8i8XYMKwt-CstTh_0VXPMWZKeueVEi9RoCXlsQAvD_BwE) | [#33](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/33) | 1 | [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-07</b> (7문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [LeetCode 216 · Combination Sum III](https://leetcode.com/problems/combination-sum-iii/description/) | [#31](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/31) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [LeetCode 39 · Combination Sum](https://leetcode.com/problems/combination-sum/) | [#27](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/27) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [LeetCode 40 · Combination Sum II](https://leetcode.com/problems/combination-sum-ii/description/) | [#29](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/29) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 159993 · 미로 탈출](https://school.programmers.co.kr/learn/courses/30/lessons/159993) | [#40](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/40) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 1844 · 게임 맵 최단거리](https://school.programmers.co.kr/learn/courses/30/lessons/1844) | [#25](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/25) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 67259 · 경주로 건설](https://school.programmers.co.kr/learn/courses/30/lessons/67259) | [#42](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/42) | 0 | - |
| [프로그래머스 87946 · 피로도](https://school.programmers.co.kr/learn/courses/30/lessons/87946) | [#41](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/41) | 1 | [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-06</b> (1문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 42895 · N으로 표현](https://school.programmers.co.kr/learn/courses/30/lessons/42895) | [#19](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/19) | 1 | [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-05</b> (3문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [LeetCode 46 · Permutations](https://leetcode.com/problems/permutations/description/) | [#14](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/14) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [LeetCode 77 · Combinations](https://leetcode.com/problems/combinations/description/) | [#15](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/15) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 49189 · 가장 먼 노드](https://school.programmers.co.kr/learn/courses/30/lessons/49189) | [#17](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/17) | 1 | [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-04</b> (1문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 43163 · 단어 변환](https://school.programmers.co.kr/learn/courses/30/lessons/43163) | [#6](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/6) | 2 | [@algoORgoal](https://github.com/algoORgoal), [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-03</b> (2문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 84512 · 모음사전](https://school.programmers.co.kr/learn/courses/30/lessons/84512) | [#52](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/52) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 86971 · 전력망을 둘로 나누기](https://school.programmers.co.kr/learn/courses/30/lessons/86971) | [#9](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/9) | 2 | [@algoORgoal](https://github.com/algoORgoal), [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-02</b> (3문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 12945 · 피보나치 수](https://school.programmers.co.kr/learn/courses/30/lessons/12945) | [#48](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/48) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 43164 · 여행경로](https://school.programmers.co.kr/learn/courses/30/lessons/43164) | [#50](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/50) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 49189 · 가장 먼 노드](https://school.programmers.co.kr/learn/courses/30/lessons/49189) | [#49](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/49) | 1 | [@codeforchoi](https://github.com/codeforchoi) |

</details>

<details>
<summary><b>week-01</b> (3문제)</summary>

| 문제 | 이슈 | 제출 | 제출자 |
| --- | --- | --- | --- |
| [프로그래머스 42584 · 주식가격](https://school.programmers.co.kr/learn/courses/30/lessons/42584) | [#44](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/44) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 42861 · 섬 연결하기](https://school.programmers.co.kr/learn/courses/30/lessons/42861) | [#46](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/46) | 1 | [@codeforchoi](https://github.com/codeforchoi) |
| [프로그래머스 43162 · 네트워크](https://school.programmers.co.kr/learn/courses/30/lessons/43162) | [#45](https://github.com/ssafy-class-16-room-09/Algorithm-01-02/issues/45) | 1 | [@codeforchoi](https://github.com/codeforchoi) |

</details>

<!-- algo-study:board:end -->
