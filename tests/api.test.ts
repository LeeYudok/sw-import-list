import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { startServer } from "../src/server";
import { sampleCatalog, sampleInstallation, seededDb } from "./helpers";

let server: ReturnType<typeof startServer>;
let base = "";

beforeAll(() => {
  server = startServer({ db: seededDb(), version: "test", port: 0 });
  base = `http://127.0.0.1:${server.port}`;
});

afterAll(() => server.stop(true));

const send = (method: string, path: string, body?: unknown, headers: Record<string, string> = {}) =>
  fetch(base + path, {
    method,
    headers: { ...(body === undefined ? {} : { "Content-Type": "application/json" }), ...headers },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

describe("읽기", () => {
  test("/healthz", async () => {
    const res = await send("GET", "/healthz");
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("ok");
  });

  test("/api/ledger", async () => {
    const body = (await (await send("GET", "/api/ledger")).json()) as { version: string; catalog: unknown[] };
    expect(body.version).toBe("test");
    expect(body.catalog).toHaveLength(144);
  });

  test("화면", async () => {
    const res = await send("GET", "/");
    expect(res.status).toBe(200);
    expect(await res.text()).toContain('<div id="root">');
  });

  test("없는 경로는 404", async () => {
    expect((await send("GET", "/nope")).status).toBe(404);
  });
});

describe("보호", () => {
  test("다른 Host 는 403", async () => {
    expect((await send("GET", "/api/ledger", undefined, { Host: "evil.example" })).status).toBe(403);
  });

  test("다른 Origin 의 쓰기는 403", async () => {
    expect((await send("POST", "/api/catalog", sampleCatalog, { Origin: "http://evil.example" })).status).toBe(403);
  });

  test("JSON 이 아닌 쓰기는 415", async () => {
    const res = await fetch(`${base}/api/catalog`, { method: "POST", body: "{}", headers: { "Content-Type": "text/plain" } });
    expect(res.status).toBe(415);
  });

  test("깨진 JSON 은 400", async () => {
    const res = await fetch(`${base}/api/catalog`, { method: "POST", body: "{", headers: { "Content-Type": "application/json" } });
    expect(res.status).toBe(400);
  });
});

describe("쓰기", () => {
  test("카탈로그·설치 기록 CRUD", async () => {
    expect((await send("POST", "/api/catalog", sampleCatalog)).status).toBe(201);
    expect((await send("POST", "/api/catalog", sampleCatalog)).status).toBe(409);

    const bad = await send("POST", "/api/catalog", { ...sampleCatalog, sw_id: "x y" });
    expect(bad.status).toBe(400);
    expect(((await bad.json()) as { fields: Record<string, string> }).fields.sw_id).toBeTruthy();

    expect((await send("PUT", "/api/catalog/test-tool", { ...sampleCatalog, name: "Renamed" })).status).toBe(200);

    expect((await send("POST", "/api/installations", sampleInstallation)).status).toBe(201);
    expect((await send("DELETE", "/api/catalog/test-tool")).status).toBe(409);

    const id = encodeURIComponent("local:macos:test-tool");
    expect((await send("PUT", `/api/installations/${id}`, { ...sampleInstallation, installed_ver: "2.0.0" })).status).toBe(200);
    expect((await send("DELETE", `/api/installations/${id}`)).status).toBe(204);
    expect((await send("DELETE", "/api/catalog/test-tool")).status).toBe(204);
    expect((await send("DELETE", "/api/catalog/test-tool")).status).toBe(404);
  });
});
