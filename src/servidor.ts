import { createServer } from "node:http";
import { demo, planBase } from "./base.ts";
import { PAGINA } from "./pagina.ts";
export const PORTA = 14290;
export function criarServidor() {
  return createServer((req, res) => {
    const send = (code: number, body: string, ctype = "application/json") => {
      res.writeHead(code, { "Content-Type": ctype }); res.end(body);
    };
    if (req.method === "GET" && req.url === "/") return send(200, PAGINA, "text/html; charset=utf-8");
    if (req.method === "GET" && req.url === "/api/health")
      return send(200, JSON.stringify({ ok: true, agente: "ara1429", porta: PORTA }));
    if (req.method === "GET" && req.url === "/api/demo") return send(200, JSON.stringify(demo()));
    if (req.method === "POST" && req.url === "/api/plan") {
      let body = "";
      req.on("data", (c) => { body += c; });
      req.on("end", () => {
        try { send(200, JSON.stringify(planBase(JSON.parse(body || "{}")))); }
        catch (e) { send(400, JSON.stringify({ error: String((e as Error).message) })); }
      });
      return;
    }
    send(404, JSON.stringify({ error: "not found" }));
  });
}
export function serve(port = PORTA) {
  criarServidor().listen(port, "127.0.0.1", () =>
    console.log("ARA 1429 at http://127.0.0.1:" + port));
}
