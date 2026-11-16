import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const code = ts.transpileModule(readFileSync("lib/course/request-origin.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const loaded = { exports: {} };
new Function("module", "exports", code)(loaded, loaded.exports);
const { sameOriginRequest } = loaded.exports;

function req(origin, host) {
  return { headers: {
    get(name) {
      if (name === "origin") return origin;
      if (name === "host") return host;
      throw new Error("Unexpected header");
    },
  } };
}

test("reviewer POST origin accepts actual routed Host, not normalized internal Next URL", () => {
  assert.equal(sameOriginRequest(req("http://127.0.0.1:35420", "127.0.0.1:35420")), true);
  assert.equal(sameOriginRequest(req("http://localhost:3000", "localhost:3000")), true);
  assert.equal(sameOriginRequest(req("https://firstcert.example", "firstcert.example")), true);
  assert.equal(sameOriginRequest(req("https://firstcert.example:8443", "firstcert.example:8443")), true);
});

test("reviewer POST origin rejects cross-site, insecure public and malformed requests", () => {
  for (const [origin, host] of [
    ["https://evil.example", "firstcert.example"],
    ["http://firstcert.example", "firstcert.example"],
    [null, "firstcert.example"],
    ["https://firstcert.example", null],
    ["null", "firstcert.example"],
    ["file:///etc/passwd", "firstcert.example"],
    ["https://firstcert.example/", "firstcert.example"],
    ["https://firstcert.example", "firstcert.example@evil.example"],
    ["http://127.0.0.1:3456", "127.0.0.1:3457"],
  ]) assert.equal(sameOriginRequest(req(origin, host)), false, JSON.stringify([origin,host]));
});

test("canonical reviewer origin restricts explicit deployment to exact trusted origin", () => {
  const prev = process.env.FIRSTCERT_CANONICAL_ORIGIN;
  try {
    process.env.FIRSTCERT_CANONICAL_ORIGIN = "https://firstcert.example";
    assert.equal(sameOriginRequest(req("https://firstcert.example", "firstcert.example")), true);
    assert.equal(sameOriginRequest(req("https://another.example", "another.example")), false);
    process.env.FIRSTCERT_CANONICAL_ORIGIN = "https://firstcert.example/";
    assert.equal(sameOriginRequest(req("https://firstcert.example", "firstcert.example")), false);
    process.env.FIRSTCERT_CANONICAL_ORIGIN = "http://firstcert.example";
    assert.equal(sameOriginRequest(req("https://firstcert.example", "firstcert.example")), false);
  } finally {
    if (prev === undefined) delete process.env.FIRSTCERT_CANONICAL_ORIGIN;
    else process.env.FIRSTCERT_CANONICAL_ORIGIN = prev;
  }
});
