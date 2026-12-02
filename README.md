# sw-import-list

소프트웨어 반입·설치 장부다. 폐쇄망(airgap) Windows 에 반입한 소프트웨어와 로컬 macOS·Linux 에 설치한 소프트웨어의 버전을 한곳에서 관리한다.

## 파일

| 파일 | 내용 |
|---|---|
| `catalog.jsonl` | 소프트웨어 목록. 한 줄에 한 소프트웨어, 공식 최신 버전과 확인일을 담는다 |
| `installations.jsonl` | 환경별 설치 현황. `zone`(airgap·local)·`os` 마다 설치 버전과 상태를 담는다 |
| `events.jsonl` | 변경 이력. 등록(`add`)·반입 준비(`stage`)·초기화(`init`)를 시간순으로 쌓는다 |
| `index.html` | 장부 뷰어. 데이터를 파일 안에 담고 있어 브라우저로 바로 연다 |
| `master.xlsx` | 같은 장부의 엑셀판 |

`index.html` 과 `master.xlsx` 는 JSONL 에서 만든 산출물이다. 내용을 고칠 때는 JSONL 을 고치고 두 파일을 다시 만든다.

## 스키마

- `catalog.jsonl`: `sw_id`, `name`, `category`, `kind`, `ecosystem`, `parent`, `purpose`, `source_url`, `latest_ver`, `latest_date`, `checked_at`
- `installations.jsonl`: `id`(`<zone>:<os>:<sw_id>`), `sw_id`, `os`, `arch`, `zone`, `installed_ver`, `installed_date`, `status`(`latest`·`update`·`staged`·`custom`), `evidence`(설치 위치나 반입 파일명), `active`, `updated_at`
- `events.jsonl`: `ts`, `action`, `id`, `name`, `from_ver`, `to_ver`, `note`

## 현황 (2026-12-02)

- 카탈로그 64종. 데이터 20, 도구 9, 정적웹 7, 에디터 6, 런타임 5, 에이전트 5, 그 밖 12
- 설치 69건. 폐쇄망 Windows 54, 로컬 macOS 8, 로컬 Linux 7
- 상태: 최신 45, 업데이트 필요 17, 반입 준비 4, 자체 빌드 3
