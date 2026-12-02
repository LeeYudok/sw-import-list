// 로컬 전용 서버 보호. 다른 사이트가 브라우저를 통해 이 서버를 부르지 못하게 한다.
//  - Host 검사: DNS rebinding(공격자 도메인을 127.0.0.1 로 풀어 접근) 차단
//  - 쓰기 요청: Origin 이 있으면 같은 출처만, 본문은 application/json 만(교차 출처면 사전 요청이 필요해 막힌다)
import { errorResponse } from "./http";

const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function allowedHosts(port: number): Set<string> {
  return new Set([`127.0.0.1:${port}`, `localhost:${port}`]);
}

export function checkRequest(req: Request, port: number): Response | null {
  const hosts = allowedHosts(port);
  const host = req.headers.get("host") ?? "";
  if (!hosts.has(host)) return errorResponse(403, "허용되지 않은 Host 입니다");

  if (!WRITE_METHODS.has(req.method)) return null;

  const origin = req.headers.get("origin");
  if (origin !== null) {
    let originHost = "";
    try {
      originHost = new URL(origin).host;
    } catch {
      return errorResponse(403, "허용되지 않은 Origin 입니다");
    }
    if (!hosts.has(originHost)) return errorResponse(403, "허용되지 않은 Origin 입니다");
  }
  if (req.method !== "DELETE") {
    const type = req.headers.get("content-type") ?? "";
    if (!type.toLowerCase().startsWith("application/json")) {
      return errorResponse(415, "Content-Type 은 application/json 이어야 합니다");
    }
  }
  return null;
}
