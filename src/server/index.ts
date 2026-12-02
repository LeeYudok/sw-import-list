// HTTP 서버 기동. 127.0.0.1 에만 바인딩하고, React 화면과 API 를 함께 서빙한다.
import page from "../web/index.html";
import { checkRequest } from "./guard";
import { errorResponse } from "./http";
import { apiRoutes, type AppContext } from "./routes";

export interface ServeOptions extends AppContext {
  port: number;
  /** true 면 화면 HMR·브라우저 콘솔 전달을 켠다(개발용). */
  dev?: boolean;
}

export const HOSTNAME = "127.0.0.1";

function serveOn(port: number, options: ServeOptions) {
  return Bun.serve({
    hostname: HOSTNAME,
    port,
    development: options.dev ? { hmr: true, console: true } : false,
    routes: {
      "/": page,
      ...apiRoutes(options),
    },
    fetch(req, server) {
      return checkRequest(req, server.port ?? 0) ?? errorResponse(404, "없는 경로입니다");
    },
  });
}

/** 지정한 포트가 쓰이고 있으면 빈 포트로 다시 띄운다. */
export function startServer(options: ServeOptions) {
  try {
    return serveOn(options.port, options);
  } catch (err) {
    if ((err as { code?: string }).code !== "EADDRINUSE" || options.port === 0) throw err;
    return serveOn(0, options);
  }
}
