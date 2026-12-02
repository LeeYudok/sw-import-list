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
