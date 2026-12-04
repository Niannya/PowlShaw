import { createHash } from "node:crypto";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const cspHeader = "content-security-policy";
const requiredAppShells = ["server/app/index.html", "server/app/_not-found.html"];
const optionalPageShells = ["server/pages/404.html", "server/pages/500.html"];

export const THEME_INIT_SCRIPT =
  '(function(){try{var s=localStorage.getItem("ps-theme");var t=s==="light"||s==="dark"?s:window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";var p=localStorage.getItem("ps-paper");var paper=p==="washi"||p==="porcelain"||p==="dawn"||p==="gallery"?p:"washi";var d=document.documentElement;d.setAttribute("data-theme",t);d.setAttribute("data-paper",paper);d.style.colorScheme=t;var m=document.querySelector(\'meta[name="color-scheme"]\');if(m)m.setAttribute("content",t)}catch(e){}})();';

export const PROLOGUE_EPIGRAPH_INIT_SCRIPT =
  '(function(){try{var el=document.getElementById("ps-epigraph");var src=document.getElementById("ps-epigraph-pool");if(!el||!src)return;var pool=JSON.parse(src.textContent||"[]");if(!Array.isArray(pool)||pool.length<2)return;var i=Math.floor(Math.random()*pool.length);var line=pool[i];if(typeof line!=="string")return;el.setAttribute("data-epigraph-index",String(i));var lead="哦，对了，";var leadEl=document.getElementById("ps-epigraph-lead");var bodyEl=document.getElementById("ps-epigraph-body");if(leadEl&&bodyEl){if(line.indexOf(lead)===0){leadEl.textContent=lead;bodyEl.textContent=line.slice(lead.length)}else{leadEl.textContent="";bodyEl.textContent=line}}else{el.textContent=line}}catch(e){}})();';

async function readOptional(path) {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

async function listAppHtmlFiles(rootDir, currentDir = rootDir) {
  let entries;
  try {
    entries = await readdir(currentDir, { withFileTypes: true });
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
  const files = [];
  for (const entry of entries) {
    const full = join(currentDir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listAppHtmlFiles(rootDir, full)));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      files.push("server/app/" + relative(rootDir, full).replaceAll("\\", "/"));
    }
  }
  return files;
}

function inlineScripts(html) {
  // The Phase 0 inputs are Next-generated documents, not user-supplied HTML.
  // Skip comments, quoted attributes and non-script raw text.
  const elements =
    /<!--[\s\S]*?-->|<(script|style|textarea|title)(?=[\t\n\f\r />])((?:[^<>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/\1\s*>|<\/?[a-z](?:[^<>"']|"[^"]*"|'[^']*')*>/gi;
  const attributes = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
  const blocks = [];
  for (const [, tag, attrs, body] of html.matchAll(elements)) {
    if (tag?.toLowerCase() !== "script" || !body) continue;
    const props = new Map();
    for (const [, name, quoted, singleQuoted, unquoted] of attrs.matchAll(attributes)) {
      if (!props.has(name.toLowerCase()))
        props.set(name.toLowerCase(), quoted ?? singleQuoted ?? unquoted ?? "");
    }
    if (props.has("src") || props.get("type") === "application/json") continue;
    // The HTML parser normalizes CRLF/CR; it does not entity-decode script text.
    blocks.push(body.replace(/\r\n?/g, "\n"));
  }
  return blocks;
}

function scriptPolicy(policy, hashes) {
  const directives = policy.split(";").map((directive) => directive.trim());
  const scripts = directives.filter((directive) => /^script-src(?:\s|$)/i.test(directive));
  if (
    scripts.length !== 1 ||
    !/^script-src 'self'(?: 'sha256-[A-Za-z0-9+/]{43}=')*$/.test(scripts[0]) ||
    directives.some((directive) => /^script-src-(?:elem|attr)(?:\s|$)/i.test(directive))
  ) {
    throw new Error("Unexpected production script policy; cannot apply Phase 0 hashes");
  }
  return directives
    .map((directive) =>
      directive === scripts[0] ? ["script-src 'self'", ...hashes].join(" ") : directive,
    )
    .join("; ");
}

// Only the data-only Turbopack bootstrap, Next Flight payloads, and the deterministic
// RootLayout theme/paper & prologue epigraph pre-paint scripts emitted for static shells are trusted.
const turbopack =
  /^\(globalThis\["TURBOPACK"\] \|\| \(globalThis\["TURBOPACK"\] = \[\]\)\)\.push\(\{"otherChunks":\[(?:"static\/chunks\/[a-zA-Z0-9_.~-]+\.js"(?:,"static\/chunks\/[a-zA-Z0-9_.~-]+\.js")*)?\],"runtimeModuleIds":\[(?:(?:0|[1-9]\d*)(?:,(?:0|[1-9]\d*))*)?\]\}\);$/;
const flight =
  /^(?:\(self\.__next_f=self\.__next_f\|\|\[\]\)\.push\(\[0\]\);?|self\.__next_f\.push\(\[(?:[13],"(?:[^"\\]|\\.)*"|2,null)\]\);?)+$/;

function isAuthorizedInlineScript(script) {
  return (
    script === THEME_INIT_SCRIPT ||
    script === PROLOGUE_EPIGRAPH_INIT_SCRIPT ||
    flight.test(script) ||
    turbopack.test(script)
  );
}

function matchesShellRoutes(route, pattern) {
  if (typeof pattern !== "string" || route.has?.length || route.missing?.length) return false;
  const regex = new RegExp(pattern);
  return ["/", "/404", "/500", "/missing/deep-page"].every((path) => regex.test(path));
}

export async function applyPhase0Csp(dist, vercelAdapter = false) {
  const nextPath = join(dist, "routes-manifest.json");
  const outputPath = join(dist, "output", "config.json");
  const discoveredAppHtmls = await listAppHtmlFiles(join(dist, "server", "app"));
  const extraAppShells = discoveredAppHtmls
    .filter((file) => !requiredAppShells.includes(file))
    .sort();
  const shellFiles = [...requiredAppShells, ...extraAppShells, ...optionalPageShells];

  const [nextJson, outputJson, ...htmlFiles] = await Promise.all([
    readFile(nextPath, "utf8"),
    readOptional(outputPath),
    ...shellFiles.map((file) => readOptional(join(dist, file))),
  ]);
  if (vercelAdapter && outputJson === undefined) {
    throw new Error("Missing Vercel build output .next/output/config.json");
  }
  const hashes = new Set();
  for (const [index, html] of htmlFiles.entries()) {
    const blocks = inlineScripts(html ?? "");
    if (index < requiredAppShells.length && !blocks.some((block) => flight.test(block.trim()))) {
      throw new Error("Missing prerendered Next Flight scripts in " + shellFiles[index]);
    }
    for (const block of blocks) {
      const script = block.trim();
      if (!isAuthorizedInlineScript(script)) {
        throw new Error("Unexpected inline script in " + shellFiles[index]);
      }
      hashes.add("'sha256-" + createHash("sha256").update(block).digest("base64") + "'");
    }
  }
  const sources = [...hashes].sort();

  // Next start and the classic @vercel/next builder consume this route manifest.
  const next = JSON.parse(nextJson);
  const nextHeaders = next.headers?.flatMap((route) =>
    route.headers
      .filter(({ key }) => key.toLowerCase() === cspHeader)
      .map((header) => ({ route, header })),
  );
  if (
    next.version !== 3 ||
    nextHeaders?.length !== 1 ||
    nextHeaders[0].route.source !== "/:path*" ||
    !matchesShellRoutes(nextHeaders[0].route, nextHeaders[0].route.regex)
  ) {
    throw new Error("Missing unique catch-all CSP in Next routes-manifest.json");
  }
  const nextHeader = nextHeaders[0].header;
  const originalPolicy = nextHeader.value;
  nextHeader.value = scriptPolicy(originalPolicy, sources);

  // With Vercel's adapter, the Build Output API v3 routing config is compiled
  // before the build script returns. Update that actual routing header too.
  if (outputJson !== undefined) {
    const output = JSON.parse(outputJson);
    const outputHeaders = output.routes?.flatMap((route) =>
      Object.keys(route.headers ?? {})
        .filter((key) => key.toLowerCase() === cspHeader)
        .map((key) => ({ route, key })),
    );
    if (
      output.version !== 3 ||
      outputHeaders?.length !== 1 ||
      outputHeaders[0].route.continue !== true ||
      !matchesShellRoutes(outputHeaders[0].route, outputHeaders[0].route.src) ||
      output.routes
        .slice(0, output.routes.indexOf(outputHeaders[0].route))
        .some((route) => route.handle)
    ) {
      throw new Error("Missing unique catch-all CSP in Vercel build output config.json");
    }
    const [
      {
        route: { headers },
        key,
      },
    ] = outputHeaders;
    if (headers[key] !== originalPolicy) {
      throw new Error("Vercel build output CSP differs from the Next routes manifest");
    }
    headers[key] = nextHeader.value;
    await writeFile(outputPath, JSON.stringify(output) + "\n");
  }
  await writeFile(nextPath, JSON.stringify(next) + "\n");
}

if (import.meta.main) {
  await applyPhase0Csp(
    fileURLToPath(new URL("../.next", import.meta.url)),
    Boolean(process.env.NEXT_ADAPTER_PATH) || process.env.NEXT_ENABLE_ADAPTER === "1",
  );
}
