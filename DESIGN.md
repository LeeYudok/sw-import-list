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
| 모서리 | radius **5px** (프로필 2px 를 덮어씀) | 사용자 지시(2026-12-02, #8 3px → #10 5px). 2px 는 너무 각져 보였고 3px 는 차이가 거의 안 보여 5px 로 했다. 표 정렬을 흐리지 않는 범위라 sharp 계열의 성격은 유지된다. 값은 `styles.css` 끝의 프로젝트 지정 블록에 있다 |
| 원형 | 상단 바 + 단일 표 (sidebar-app·dashboard-grid 아님) | 목적지가 탭 6개뿐이라 사이드바가 필요 없다. 첫 화면에서 바로 표가 보여야 한다 |
| 요약 수치 | 카드 격자 대신 구분선 한 행(`dl`) | 수치 6개를 한 줄로 훑으면 된다. 카드로 감싸면 표가 아래로 밀린다 |
| 목록 | `table` 프리미티브 + 기존 정렬 로직 | 열 간 비교가 과업이라 표가 맞다. 행 드래그·열 숨김이 필요 없어 `table-sortable` 은 쓰지 않는다 |
| 필터 | `native-select` | 선택지가 수십 개 이하이고 키보드 입력이 빠르다 |
| 편집 | `dialog` + `field` | 표 맥락을 유지한 채 한 건을 고친다 |
| 상태 색 | `success`·`warning`·`primary`·`secondary` 토큰 + 글자 | 색만으로 구분하지 않도록 상태명·버전을 항상 함께 보인다 |

## 쓰지 않은 것

- 사이드바·하단 탭바: 목적지가 적다.
- `table-sortable`(@tanstack/react-table·@dnd-kit): 정렬은 이미 순수 함수(`lib/sort.ts`)로 있고, 행 순서 변경은 과업이 아니다.
- `profile-scope`: 프로필 축 정의를 프로젝트 루트에 깔지만, 이 앱은 프로필 하나만 쓴다. `<html>` 의 data-* 속성은 `index.html` 에 직접 적었다.

## 빌드 제약

단일 실행파일에 화면을 넣으려고 Vite 대신 Bun HTML import 번들러를 쓴다. Tailwind 는 `bun-plugin-tailwind` 로 처리한다(개발 서버는 `bunfig.toml`, 빌드는 `scripts/build.ts`). 폰트(Geist·Geist Mono·Noto Sans KR)는 `src/web/assets/fonts/` 에 self-host 한다.
