# AGENTS.md — sw-import-list

**기계 판독용 정보는 [`AGENTS.yaml`](AGENTS.yaml)** — 구성요소 그래프(`nodes`/`edges`), `commands`, `secret_files`(경로·키 이름만), `policies`, `known_issues` 등. 작업 전 이 파일을 먼저 읽고, 구성요소·경로·명령·환경변수가 바뀌면 이 문서와 **함께** 갱신한다. 두 파일이 어긋나면 실제 코드·파일시스템을 확인해 둘 다 고친다. 고친 뒤엔 `scripts/check-agents-yaml.sh` 로 검증한다. 날짜·버전 값은 항상 따옴표로 감싼다.

## 이 레포

소프트웨어 반입·설치 장부와 그 장부를 다루는 단일 실행파일 `sw` 다. 개요·명령·구조는 [README.md](README.md) 를 본다.

## 작업 규칙

- 이슈 먼저 → `batch/claude-<YYYYMMDD>-<8자리 hex>` 브랜치 → PR(`Closes #N`, 이슈마다 따로 적는다) → merge commit(squash 금지).
- 커밋 제목은 `[<model>] <type>: <desc> (#N)`. `scripts/commit-msg.sh` hook 이 검사한다.
- 커밋 전 `bun run typecheck && bun test` 를 통과시킨다. 구조·명령을 바꿨으면 `scripts/check-agents-yaml.sh` 도 돌린다.

## 모듈 경계

- 호출 방향은 `web → server → services → db/repo` 하나뿐이다. 거꾸로 부르지 않는다.
- `db/repo` 는 SQL 만 둔다. 검증·이력 기록 같은 규칙은 `services` 에 둔다.
- 쓰기는 서비스 함수 하나가 한 트랜잭션 안에서 본 테이블과 `events` 를 함께 바꾼다.
- 입력 검증은 `src/shared/validate.ts` 하나로 서버와 화면이 함께 쓴다.
- 화면 컴포넌트는 `fetch` 를 직접 쓰지 않고 `web/api/client.ts` 를 쓴다. 계산은 `web/lib/`, 상태는 `web/hooks/` 에 둔다.

## 데이터 규칙

- 스키마를 바꾸면 `SCHEMA_VERSION` 을 올리고 `MIGRATIONS` 에 단계를 더한다. 이미 배포한 단계는 고치지 않는다.
- `data/seed/*.jsonl` 은 실행파일에 내장된다. 필드를 더하면 스키마·타입·검증·repo·내보내기를 함께 고치고, 내보내기 왕복 테스트(`tests/db.test.ts`)로 손실이 없는지 확인한다.
- 서버는 `127.0.0.1` 에만 바인딩한다. 쓰기 요청은 `server/guard.ts` 의 Host·Origin·Content-Type 검사를 거친다.

## UI 규칙 (ui.doksam.com)

- 프리미티브는 `src/web/components/ui/` 에 ui.doksam.com 레지스트리로 설치하고 손으로 고치지 않는다. 바꿀 동작은 `src/web/components/` 에서 조합한다.
- 색은 시맨틱 토큰(`bg-background`·`text-muted-foreground`·`text-success` 등)만 쓴다. 이모지 아이콘 금지, 아이콘은 Phosphor.
- 프로필은 `profile-admin` 이다. 예외로 radius 만 사용자 지시로 4px 를 쓴다(`styles.css` 끝 블록, #8·#10·#12). 그 밖의 축(density 등)은 덮어쓰지 않는다.
- 외부 CDN·폰트 URL 을 쓰지 않는다(오프라인). 폰트는 `src/web/assets/fonts/` 에 둔다.
- 목록 로고는 Simple Icons(CC0) path 를 `src/web/lib/brand-icons.gen.ts` 에 내재화해 쓴다. 이 파일은 직접 고치지 않는다. 로고를 더하려면 `src/web/lib/brand.ts` 매핑을 고치고 `bun scripts/gen-brand-icons.ts` 를 돌린다. `simple-icons` 는 이 스크립트만 쓰는 개발 의존성이다.
- README 이미지도 외부 URL 로 걸지 않는다. 배지는 `docs/badges/` 의 SVG 를 상대 경로로 부르고, 바꿀 때만 `bun scripts/fetch-readme-badges.ts` 로 다시 받는다.
- 화면을 고친 뒤 `python3 ~/.claude/skills/dok3-doksam-ui/scripts/check_standards.py src/web` 로 위반 0건을 확인한다.
- `bunfig.toml` 의 `[install] peer = false` 를 지우지 않는다. 지우면 npm `bun` 패키지가 깔려 `bun run build` 가 다른 bun 으로 빌드된다.
