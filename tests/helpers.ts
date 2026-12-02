// 테스트 공용: 메모리 DB 를 내장 시드로 채워 연다.
import { openDatabase } from "../src/db/connection";
import { embeddedSeed, loadSeed } from "../src/db/seed";

export function seededDb() {
  const db = openDatabase(":memory:");
  loadSeed(db, embeddedSeed());
  return db;
}

export const sampleCatalog = {
  sw_id: "test-tool",
  name: "Test Tool",
  category: "도구",
  kind: "app",
  ecosystem: "go",
  parent: null,
  purpose: "테스트용",
  source_url: "https://example.com/test-tool",
  latest_ver: "2.0.0",
  latest_date: "2026-11-01",
  checked_at: "2026-12-02",
};

export const sampleInstallation = {
  sw_id: "test-tool",
  os: "macos",
  zone: "local",
  arch: "arm64",
  installed_ver: "1.0.0",
  installed_date: "2026-12-01",
  status: "update",
  evidence: "/usr/local/bin/test-tool",
  active: true,
};
