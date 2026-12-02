// API 라우트. 핸들러는 요청을 읽어 서비스를 부르고 응답만 만든다.
import type { Database } from "bun:sqlite";
import type { Server } from "bun";
import { readNote } from "../shared/validate";
import { createCatalog, editCatalog, removeCatalog } from "../services/catalog";
import { createInstallation, editInstallation, removeInstallation } from "../services/installations";
import { readLedger } from "../services/ledger";
import { checkRequest } from "./guard";
import { json, noContent, readJson, toErrorResponse } from "./http";

export interface AppContext {
  db: Database;
  version: string;
}

type ParamRequest = Request & { params: Record<string, string> };
type Handler = (req: ParamRequest, server: Server<unknown>) => Response | Promise<Response>;

/** Host·Origin 검사와 오류 변환을 한 곳에서 감싼다. */
function guarded(handler: Handler): Handler {
  return async (req, server) => {
    const blocked = checkRequest(req, server.port ?? 0);
    if (blocked) return blocked;
    try {
      return await handler(req, server);
    } catch (err) {
      return toErrorResponse(err);
    }
  };
}

export function apiRoutes({ db, version }: AppContext) {
  return {
    "/healthz": { GET: guarded(() => new Response("ok")) },

    "/api/ledger": { GET: guarded(() => json(readLedger(db, version))) },

    "/api/catalog": {
      POST: guarded(async (req) => {
        const body = await readJson(req);
        return json(createCatalog(db, body, readNote(body)), 201);
      }),
    },
    "/api/catalog/:id": {
      PUT: guarded(async (req) => {
        const body = await readJson(req);
        return json(editCatalog(db, req.params.id!, body, readNote(body)));
      }),
      DELETE: guarded((req) => {
        removeCatalog(db, req.params.id!);
        return noContent();
      }),
    },

    "/api/installations": {
      POST: guarded(async (req) => {
        const body = await readJson(req);
        return json(createInstallation(db, body, readNote(body)), 201);
      }),
    },
    "/api/installations/:id": {
      PUT: guarded(async (req) => {
        const body = await readJson(req);
        return json(editInstallation(db, req.params.id!, body, readNote(body)));
      }),
      DELETE: guarded((req) => {
        removeInstallation(db, req.params.id!);
        return noContent();
      }),
    },
  };
}
