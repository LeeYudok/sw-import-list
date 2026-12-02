# DESIGN.md — sw 장부 화면

ui.doksam.com 표준(Mode A 소비자) 위에서 이 화면을 어떻게 설계했는지 적는다.

## 사용자 과업

- 한 사람이 자기 PC 에서 띄워, 폐쇄망 Windows·로컬 macOS·Linux 에 깔린 소프트웨어 버전을 확인하고 고친다.
- 자주 하는 일은 세 가지다. ① 업데이트가 필요한 항목 찾기 ② OS 별 설치 버전 비교 ③ 반입·설치 후 기록 수정.
- 입력 장치는 키보드와 마우스이고, 화면 폭은 노트북 이상이다. 모바일은 확인용으로만 깨지지 않게 한다.

## 선택

| 축 | 선택 | 이유 |
|---|---|---|
| 프로필 | `profile-admin` (slate·Geist·light·compact·crisp) | 내부 관리 도구다. 표의 행·버전 열 비교가 핵심이라 밀도를 높인다 |
| 모서리 | radius **4px** (프로필 2px 를 덮어씀) | 사용자 지시(2026-12-02, #8 3px → #10 5px → #12 4px). 화면을 보며 맞춘 값이다. 표 정렬을 흐리지 않는 범위라 sharp 계열의 성격은 유지된다. 값은 `styles.css` 끝의 프로젝트 지정 블록에 있다 |
| 원형 | 상단 바 + 단일 표 (sidebar-app·dashboard-grid 아님) | 목적지가 탭 6개뿐이라 사이드바가 필요 없다. 첫 화면에서 바로 표가 보여야 한다 |
| 요약 수치 | 카드 격자 대신 구분선 한 행(`dl`) | 수치 6개를 한 줄로 훑으면 된다. 카드로 감싸면 표가 아래로 밀린다 |
| 목록 | `table` 프리미티브 + 기존 정렬 로직 | 열 간 비교가 과업이라 표가 맞다. 행 드래그·열 숨김이 필요 없어 `table-sortable` 은 쓰지 않는다 |
| 목록 열 | 모든 탭 첫 열은 `No.`(현재 정렬·필터 기준 순번). 전체 비교의 `간단` 프리셋은 `No.`·`소프트웨어명`·`최신버전`·`반입버전`·`카테고리`·`용도` | 사용자 지시(2026-12-02, #14, 열 이름 `종류`→`카테고리`는 #21, `이름`→`소프트웨어명`은 #24). OS 별 설치 버전은 `기본` 부터 보인다. 카탈로그에는 반입 준비 버전이 없어 `반입버전` 은 당분간 `-` 로 둔다 |
| 이름 배지 | 이름 옆 `secondary` 배지. 라이브러리는 `Go 라이브러리`·`Python 라이브러리`, 확장·테마는 `Hugo 테마` 처럼 상위 제품, 나머지는 `앱`·`CLI`·`서비스` 같은 형태만 쓴다. 툴팁에 package-url(purl) type(`pkg:golang`·`pkg:pypi`·`pkg:npm`·`pkg:cargo`·`pkg:maven`)을 적는다 | #16. 열을 늘리지 않고 `간단` 프리셋에서 언어·형태를 보이려고 이름 칸에 붙였다. 표기는 CycloneDX·SPDX SBOM 이 쓰는 purl 과 deps.dev 의 이름 옆 저장소 표시를 참고했다. 언어별 색은 쓰지 않는다(하드코딩 색 금지, 글자로 구분) |
| 이름 로고 | 이름 앞 14px 로고. 제품 로고 → (확장·테마) 상위 제품 → (라이브러리) 언어 → 형태별 Phosphor 아이콘 순으로 고른다. 한 가지 색(`text-muted-foreground`)으로 그린다 | #20. 폐쇄망이라 Simple Icons(CC0) 의 path 만 소스에 내재화했다(로고 32개, 52 KB). 브랜드 색을 쓰지 않아 하드코딩 색 규칙을 지키고 가볍다. 로고가 없는 제품(VS Code·Playwright·Oracle 등)은 형태 아이콘으로 대신한다 |
| 필터 | `native-select` | 선택지가 수십 개 이하이고 키보드 입력이 빠르다 |
| 편집 | `dialog` + `field` | 표 맥락을 유지한 채 한 건을 고친다 |
| 상태 색 | `success`·`warning`·`primary`·`secondary` 토큰 + 글자 | 색만으로 구분하지 않도록 상태명·버전을 항상 함께 보인다 |

## 쓰지 않은 것

- 사이드바·하단 탭바: 목적지가 적다.
- `table-sortable`(@tanstack/react-table·@dnd-kit): 정렬은 이미 순수 함수(`lib/sort.ts`)로 있고, 행 순서 변경은 과업이 아니다.
- `profile-scope`: 프로필 축 정의를 프로젝트 루트에 깔지만, 이 앱은 프로필 하나만 쓴다. `<html>` 의 data-* 속성은 `index.html` 에 직접 적었다.

## 빌드 제약

단일 실행파일에 화면을 넣으려고 Vite 대신 Bun HTML import 번들러를 쓴다. Tailwind 는 `bun-plugin-tailwind` 로 처리한다(개발 서버는 `bunfig.toml`, 빌드는 `scripts/build.ts`). 폰트(Geist·Geist Mono·Noto Sans KR)는 `src/web/assets/fonts/` 에 self-host 한다.
