# sw-import-list

[![Bun](https://img.shields.io/badge/Bun-000000?style=flat-square&logo=bun&logoColor=white)](https://bun.sh/)
[![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![shadcn/ui](https://img.shields.io/badge/shadcn%2Fui-000000?style=flat-square&logo=shadcnui&logoColor=white)](https://ui.shadcn.com/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
![조회수](https://count.doksam.com/badge/sw-import-list.svg)

소프트웨어 반입·설치 장부다. 폐쇄망(airgap) Windows 에 반입한 소프트웨어와 로컬 macOS·Linux 에 설치한 소프트웨어의 버전을 한곳에서 관리한다.

`sw` 는 설치 없이 바로 실행하는 단일 실행파일이다. 화면(React), 저장소(SQLite), 초기 데이터가 모두 한 파일에 들어 있다.

## 실행

```bash
./sw-0.0.1-darwin-arm64          # 브라우저가 http://127.0.0.1:18790/ 으로 열린다
./sw-0.0.1-darwin-arm64 --help
```

| 명령 | 하는 일 |
|---|---|
| `sw [serve] [--port N] [--db 경로] [--no-open]` | 장부 화면을 띄운다(기본) |
| `sw export [--db 경로] [--out 폴더]` | DB 를 JSONL 3개로 내보낸다 |
| `sw version` | 버전을 보여 준다 |

- DB 는 실행파일 옆 `sw.db` 다. 없으면 내장 초기 데이터(`data/seed/`)로 새로 만든다.
- 서버는 `127.0.0.1` 에만 열린다. 기본 포트 18790 이 쓰이고 있으면 빈 포트를 쓴다.
- 화면에서 소프트웨어(카탈로그)와 설치 기록을 추가·수정·삭제한다. 모든 변경은 변경 이력에 남는다.

## 개발

Bun 1.4 이상이 필요하다.

```bash
bun install
bun run dev          # 소스로 서버 실행(화면 HMR), DB 는 data/sw.db
bun test             # 단위·API 테스트
bun run typecheck
bun run build        # dist/sw-<버전>-darwin-arm64
bun run build:win    # dist/sw-<버전>.exe
bun run build:all    # macOS·Windows·Linux
```

화면은 Bun 내장 번들러(HTML import)로 묶는다. 단일 실행파일 하나에 화면까지 넣으려는 것이라 Vite 를 쓰지 않는다.

UI 는 [ui.doksam.com](https://ui.doksam.com) 표준을 따른다. 프로필은 `profile-admin` 이고, 프리미티브는 그 레지스트리에서 설치한다(`components.json` 의 `@doksam-ui`). Tailwind v4 는 `bun-plugin-tailwind` 로 처리한다. 설계 선택은 [DESIGN.md](DESIGN.md) 에 적었다.

```bash
bunx --bun shadcn@latest add https://ui.doksam.com/r/<이름>.json   # 프리미티브 추가
```

## 구조

```
src/
  cli.ts            진입점 — 인자를 해석해 명령을 부른다
  cli/              args(인자) · commands(serve·export·version) · paths(기본 경로) · open-browser
  server/           index(Bun.serve) · routes(API) · guard(Host·Origin 검사) · http(응답·오류)
  services/         카탈로그·설치 기록 추가·수정·삭제와 변경 이력 기록, 장부 조회·내보내기
  db/               schema · connection(마이그레이션) · seed(JSONL) · repo/(테이블별 SQL)
  shared/           타입 · 입력 검증 · 시각 — 서버와 화면이 함께 쓴다
  web/              React 화면
    api/            서버 API 호출
    hooks/          useLedger · useForm · useTheme · useStoredState
    lib/            views(탭·열 정의) · filter · sort · csv · labels · utils(cn)
    components/     표·필터·탭·KPI·모달·폼
    components/ui/  ui.doksam.com 에서 설치한 shadcn 프리미티브(손으로 고치지 않는다)
    assets/fonts/   self-host 폰트(Geist·Geist Mono·Noto Sans KR, OFL)
    lib/brand.ts    목록 로고 매핑(제품 → 상위 제품 → 라이브러리 언어 → 형태)
    lib/brand-icons.gen.ts  내재화한 로고 path(Simple Icons, CC0). bun scripts/gen-brand-icons.ts 로 생성
data/seed/          초기 데이터 JSONL — 실행파일에 내장된다
legacy/             이전 판 산출물(정적 index.html, master.xlsx)
scripts/            build.ts · commit-msg.sh · check-agents-yaml.sh
tests/              bun test
```

계층은 한 방향으로만 부른다: `web → (HTTP) → server → services → db/repo`. `shared` 는 어느 계층에서나 쓴다.

## 데이터

| 테이블 | 내용 |
|---|---|
| `catalog` | 소프트웨어 목록. 공식 최신 버전·배포일·확인일·출처, 제공 사이트(`homepage_url`, 스키마 v2) |
| `installations` | 환경별 설치 기록. id 는 `<zone>:<os>:<sw_id>`. 상태는 `latest`·`update`·`staged`·`custom` |
| `events` | 변경 이력. 추가만 한다 |

스키마는 `src/db/schema.ts` 이고 `PRAGMA user_version` 으로 판을 관리한다. 바꿀 때는 `SCHEMA_VERSION` 을 올리고 `src/db/connection.ts` 의 `MIGRATIONS` 에 단계를 더한다.

초기 데이터를 바꾸려면 앱에서 고친 뒤 `sw export --out data/seed` 로 JSONL 을 다시 쓰고 커밋한다.

## 현황 (2026-12-02 초기 데이터)

- 카탈로그 86종, 설치 기록 69건(폐쇄망 Windows 54, macOS 8, Linux 7), 변경 이력 24건
- 상태: 최신 39, 업데이트 필요 23, 반입 준비 4, 자체 빌드 3
- 카탈로그는 jex3 README(`README.md`·`aicoder/README.md`·`jbb-ops/README.md`)의 서드파티 소프트웨어를 합집합으로 담는다(#14)
- 최신 버전·배포일은 2026-12-02 에 공식 출처(GitHub 릴리스·npm·PyPI·Go 모듈 프록시·Maven Central·crates.io·공식 페이지)와 대조했다. 버전 라인을 고정해 쓰는 것(Apache Tomcat 9, Azul Zulu JDK 8·11, Rocky Linux 9)은 그 라인의 최신을, nginx 는 Stable, Node.js 는 Active LTS 를 적는다
- 제공 사이트는 공식 사이트, 없으면 소스 저장소(GitHub 등)다. 86종 가운데 83종에 있다. 자체 제작 3종(ragpipe·go-docmd·software-inventory)은 비어 있다(#27)
