import { createHash } from "node:crypto";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, expect, it, vi } from "vitest";
import { PROLOGUE_EPIGRAPH_INIT_SCRIPT, THEME_INIT_SCRIPT } from "@powlshaw/contracts";

const builds: string[] = [];
const policy =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; media-src 'self'";
const regex = "^/(?:.*)$";
const initialHeaders = [{ key: "Content-Security-Policy", value: policy }];
const turbopack =
  '(globalThis["TURBOPACK"] || (globalThis["TURBOPACK"] = [])).push({"otherChunks":["static/chunks/3qw2g-bnza932.js","static/chunks/3cacvxpnjqwzl.js","static/chunks/1idtyyprnwyxt.js"],"runtimeModuleIds":[71419]});';
const boot = "(self.__next_f=self.__next_f||[]).push([0])";
const home = 'self.__next_f.push([1,"home"])';
const error = 'self.__next_f.push([1,"error"])';
const hash = (script: string) =>
  "'sha256-" + createHash("sha256").update(script).digest("base64") + "'";

async function fixture() {
  const dist = await mkdtemp(join(tmpdir(), "powlshaw-phase0-csp-"));
  builds.push(dist);
  await mkdir(join(dist, "server", "app"), { recursive: true });
  await writeFile(
    join(dist, "server", "app", "index.html"),
    '<script src="/_next/static/boot.js"></script><script-data></script-data>' +
      "<!-- <script>ignored</script> -->" +
      '<script id="ps-epigraph-pool" type="application/json">["哦，对了，甲。","哦，对了，乙。"]</script>' +
      "<script>" +
      THEME_INIT_SCRIPT +
      "</script><script>" +
      PROLOGUE_EPIGRAPH_INIT_SCRIPT +
      "</script><script>" +
      turbopack +
      "</script><script>" +
      boot +
      "</script><script>\r\n" +
      home +
      "</script>",
  );
  await writeFile(
    join(dist, "server", "app", "_not-found.html"),
    "<script>" + boot + "</script><script>" + error + "</script>",
  );
  await writeFile(
    join(dist, "routes-manifest.json"),
    JSON.stringify({
      version: 3,
      headers: [{ source: "/:path*", regex, headers: initialHeaders }],
    }),
  );
  return dist;
}

async function runFinalizer(dist: string, adapter = false) {
  // This deployment helper is plain Node ESM, outside the app's TypeScript graph.
  const path = "../apps/web/scripts/phase0-csp.mjs";
  const { applyPhase0Csp } = (await import(/* @vite-ignore */ path)) as {
    applyPhase0Csp(dist: string, adapter?: boolean): Promise<void>;
  };
  await applyPhase0Csp(dist, adapter);
}

afterEach(async () => {
  vi.unstubAllEnvs();
  vi.resetModules();
  await Promise.all(builds.splice(0).map((dist) => rm(dist, { recursive: true, force: true })));
});

it("keeps production shells prerendered with V6 media-src and immutable /audio headers", async () => {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("R2_ENDPOINT", "https://media-r2.example.com");
  const { default: config } = await import("../apps/web/next.config");
  const routes = await config.headers?.();
  const cspHeader = routes
    ?.find(({ source }) => source === "/:path*")
    ?.headers.find(({ key }) => key === "Content-Security-Policy")?.value;

  expect(config.cacheComponents).toBe(true);
  expect(cspHeader?.split("; ").find((directive) => directive.startsWith("script-src "))).toBe(
    "script-src 'self'",
  );
  expect(cspHeader?.split("; ").find((directive) => directive.startsWith("media-src "))).toBe(
    "media-src 'self' https://media-r2.example.com",
  );
  expect(routes?.some(({ source }) => source === "/audio/:path*")).toBe(true);
});

it("authorizes Flight, Turbopack, THEME_INIT_SCRIPT, and PROLOGUE_EPIGRAPH_INIT_SCRIPT in both manifests", async () => {
  const dist = await fixture();
  const vercelManifest = join(dist, "output", "config.json");
  const nextManifest = join(dist, "routes-manifest.json");
  await mkdir(join(dist, "output"));
  await writeFile(
    vercelManifest,
    JSON.stringify({
      version: 3,
      routes: [{ src: "/(.*)", headers: { "content-security-policy": policy }, continue: true }],
    }),
  );

  await runFinalizer(dist, true);
  const [next, vercel] = await Promise.all([
    readFile(nextManifest, "utf8"),
    readFile(vercelManifest, "utf8"),
  ]);
  const scriptSrc = [
    "script-src 'self'",
    ...[
      hash(THEME_INIT_SCRIPT),
      hash(PROLOGUE_EPIGRAPH_INIT_SCRIPT),
      hash(turbopack),
      hash(boot),
      hash("\n" + home),
      hash(error),
    ].sort(),
  ].join(" ");
  const expected = policy.replace("script-src 'self'", scriptSrc);
  expect(JSON.parse(next)).toEqual({
    version: 3,
    headers: [
      { source: "/:path*", regex, headers: [{ key: "Content-Security-Policy", value: expected }] },
    ],
  });
  expect(JSON.parse(vercel)).toEqual({
    version: 3,
    routes: [{ src: "/(.*)", headers: { "content-security-policy": expected }, continue: true }],
  });
  await runFinalizer(dist, true);
  expect(await readFile(nextManifest, "utf8")).toBe(next);
  expect(await readFile(vercelManifest, "utf8")).toBe(vercel);
});

it("rejects a Turbopack bootstrap that references a non-chunk path", async () => {
  const dist = await fixture();
  const shell = join(dist, "server", "app", "index.html");
  const html = await readFile(shell, "utf8");
  await writeFile(shell, html.replace("static/chunks/3qw2g-bnza932.js", "images/example.svg"));
  await expect(runFinalizer(dist)).rejects.toThrow(/Unexpected inline script/);
});

it("does not publish partial results when the active Vercel output manifest is missing", async () => {
  const dist = await fixture();
  const nextManifest = join(dist, "routes-manifest.json");
  const before = await readFile(nextManifest, "utf8");
  await expect(runFinalizer(dist, true)).rejects.toThrow(/Missing Vercel build output/);
  expect(await readFile(nextManifest, "utf8")).toBe(before);
});

it("fails the build if the default not-found shell is missing", async () => {
  const dist = await fixture();
  await rm(join(dist, "server", "app", "_not-found.html"));
  await expect(runFinalizer(dist)).rejects.toThrow(/not-found/);
});

it("rejects unexpected executable inline scripts but ignores framework JSON data", async () => {
  const dist = await fixture();
  const fallback = join(dist, "server", "pages", "500.html");
  await mkdir(join(dist, "server", "pages"));
  await writeFile(
    fallback,
    '<script id="__NEXT_DATA__" type="application/json">{"page":"/_error"}</script>',
  );
  await expect(runFinalizer(dist)).resolves.toBeUndefined();
  await writeFile(fallback, "<script>globalThis.unexpected = 1</script>");
  await expect(runFinalizer(dist)).rejects.toThrow(/Unexpected inline script/);
});

it("rejects a Vercel CSP rule that only covers one route", async () => {
  const dist = await fixture();
  await mkdir(join(dist, "output"));
  await writeFile(
    join(dist, "output", "config.json"),
    JSON.stringify({
      version: 3,
      routes: [{ src: "^/$", headers: { "content-security-policy": policy }, continue: true }],
    }),
  );
  await expect(runFinalizer(dist, true)).rejects.toThrow(/catch-all CSP in Vercel/);
});

it("rejects overriding script-src-attr without patching the manifest", async () => {
  const dist = await fixture();
  const manifest = join(dist, "routes-manifest.json");
  const unsafe = (await readFile(manifest, "utf8")).replace(
    policy,
    policy + "; script-src-attr 'unsafe-inline'",
  );
  await writeFile(manifest, unsafe);
  await expect(runFinalizer(dist)).rejects.toThrow(/Unexpected production script policy/);
  expect(await readFile(manifest, "utf8")).toBe(unsafe);
});
