import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the guided customer claim flow", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /SeguroHub/);
  assert.match(html, /Reportar siniestro/);
  assert.match(html, /Contanos que pasó\./);
  assert.match(html, /Hola, ¿con qué necesitás ayuda: auto u hogar\?/);
  assert.match(html, /DNI/);
  assert.match(html, /Consulta asegurado/);
  assert.match(html, /Robo, rotura o daño en casa/);
  assert.match(html, /Choque, robo o daño del vehículo/);
  assert.match(html, /Todavía no hace falta subir nada/);
  assert.doesNotMatch(html, /react-loading-skeleton|codex-preview|Gestor documental|Agentes y sistemas|DNIs demo|Primero validamos DNI|Probar OK|Probar error|_mal|%/i);
});
