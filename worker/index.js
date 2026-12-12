const ROOM_CODE = /^[A-Z2-9]{24}$/;
const MAX_BODY_BYTES = 64 * 1024;
const MAX_DOCUMENTS = 10000;

function json(data, status = 200, headers = {}) {
  return new Response(status === 204 ? null : JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
      "access-control-allow-headers": "content-type",
      ...headers,
    },
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/health") return json({ ok: true });
    if (!url.pathname.startsWith("/api/")) {
      const response = await env.ASSETS.fetch(request);
      const headers = new Headers(response.headers);
      if (url.pathname === "/" || url.pathname === "/index.html" || headers.get("content-type")?.includes("text/html")) {
        headers.set("cache-control", "no-store, max-age=0");
      }
      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
      });
    }
    if (request.method === "OPTIONS") return json({}, 204);

    const parts = url.pathname.slice("/api/".length).split("/").filter(Boolean);
    const room = parts.shift() || "";
    if (!ROOM_CODE.test(room)) return json({ error: "Invalid room code" }, 400);

    const id = env.ROOM.idFromName(room);
    return env.ROOM.get(id).fetch(new Request(`https://room.internal/${parts.join("/")}${url.search}`, request));
  },
};

export class Room {
  constructor(ctx) {
    this.ctx = ctx;
    this.storage = ctx.storage;
  }

  async fetch(request) {
    const url = new URL(request.url);
    const collection = url.searchParams.get("collection");
    if (request.headers.get("Upgrade") === "websocket") {
      if (!collection || collection.length > 200) return json({ error: "Invalid collection" }, 400);
      const pair = new WebSocketPair();
      const [client, server] = Object.values(pair);
      this.ctx.acceptWebSocket(server);
      server.serializeAttachment({ collection });
      server.send(JSON.stringify({ collection, docs: await this.list(collection) }));
      return new Response(null, { status: 101, webSocket: client });
    }

    if (request.method === "OPTIONS") return json({}, 204);
    const parts = url.pathname.split("/").filter(Boolean);
    if (!parts.length) return json({ error: "Missing collection" }, 400);
    const hasDoc = ["PUT", "PATCH", "DELETE"].includes(request.method) || url.searchParams.has("doc");
    const docId = hasDoc ? (url.searchParams.get("doc") || parts.pop() || "") : "";
    const collectionPath = parts.join("/");
    if (!collectionPath || collectionPath.length > 200) return json({ error: "Invalid collection" }, 400);

    try {
      if (request.method === "GET") {
        if (docId) {
          const value = await this.get(collectionPath, docId);
          return value ? json({ id: docId, ...value }) : json({ error: "Not found" }, 404);
        }
        return json(await this.list(collectionPath));
      }

      if (request.method === "POST" && !docId) {
        const value = await this.readBody(request);
        const newId = `m_${crypto.randomUUID().replaceAll("-", "")}`;
        await this.put(collectionPath, newId, value);
        return json({ id: newId, ...value }, 201);
      }

      if (["PUT", "PATCH"].includes(request.method) && docId) {
        const value = await this.readBody(request);
        const next = request.method === "PATCH"
          ? { ...(await this.get(collectionPath, docId) || {}), ...value }
          : value;
        await this.put(collectionPath, docId, next);
        return json({ id: docId, ...next });
      }

      if (request.method === "DELETE" && docId) {
        await this.remove(collectionPath, docId);
        return json({ ok: true });
      }

      return json({ error: "Method not allowed" }, 405);
    } catch (error) {
      return json({ error: error.message || "Request failed" }, error.status || 500);
    }
  }

  async webSocketMessage() {}
  async webSocketClose(socket) { socket.close(); }
  async webSocketError(socket) { socket.close(); }

  async readBody(request) {
    const length = Number(request.headers.get("content-length") || 0);
    if (length > MAX_BODY_BYTES) throw Object.assign(new Error("Document too large"), { status: 413 });
    const text = await request.text();
    if (new TextEncoder().encode(text).byteLength > MAX_BODY_BYTES) {
      throw Object.assign(new Error("Document too large"), { status: 413 });
    }
    try {
      const value = JSON.parse(text);
      if (!value || Array.isArray(value) || typeof value !== "object") throw new Error();
      return value;
    } catch {
      throw Object.assign(new Error("Invalid JSON document"), { status: 400 });
    }
  }

  async all() {
    return this.storage.list({ prefix: "doc:" });
  }

  async get(collection, id) {
    return (await this.storage.get(`doc:${collection}/${id}`)) || null;
  }

  async list(collection) {
    const data = await this.storage.list({ prefix: `doc:${collection}/` });
    return [...data.entries()].map(([key, value]) => ({ id: key.slice(`doc:${collection}/`.length), ...value }));
  }

  async put(collection, id, value) {
    const key = `doc:${collection}/${id}`;
    if (!(await this.storage.get(key))) {
      const current = await this.all();
      if (current.size >= MAX_DOCUMENTS) {
        throw Object.assign(new Error("Room document limit reached"), { status: 413 });
      }
    }
    await this.storage.put(key, value);
    await this.broadcast(collection);
  }

  async remove(collection, id) {
    const key = `doc:${collection}/${id}`;
    if (!(await this.storage.get(key))) return;
    await this.storage.delete(key);
    await this.broadcast(collection);
  }

  async broadcast(collection) {
    const message = JSON.stringify({ collection, docs: await this.list(collection) });
    for (const socket of this.ctx.getWebSockets()) {
      if (socket.deserializeAttachment()?.collection !== collection) continue;
      try { socket.send(message); } catch { socket.close(); }
    }
  }
}
