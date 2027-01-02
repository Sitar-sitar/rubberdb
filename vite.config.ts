import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
import { defineConfig, type Plugin } from "vite";

// GitHub Actions 上では GitHub Pages のサブパスを既定にする。
// CI は `vite build --base /rubberdb/` で明示指定するため、CLI 指定が優先される。
const IS_GITHUB_PAGES = process.env.GITHUB_ACTIONS === "true";

// 本番 HTML にだけ CSP を付与する。dev サーバーは Vite が HMR 用の
// インラインスクリプトを注入するため、同じ CSP を適用すると起動できない。
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  "img-src 'self' data:",
  "connect-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join("; ");

function vitePluginProductionCsp(): Plugin {
  return {
    name: "rubber-index-production-csp",
    apply: "build",
    transformIndexHtml() {
      return [
        {
          tag: "meta",
          attrs: {
            "http-equiv": "Content-Security-Policy",
            content: CONTENT_SECURITY_POLICY,
          },
          injectTo: "head-prepend",
        },
      ];
    },
  };
}

/**
 * 本番ビルド時のみ rubberData.ts の製品配列を辞書＋タプル形式へ圧縮し、
 * 実行時に元の Rubber[] と同一構造へ展開することで JS バンドル肥大化を抑える。
 * ソースコード（client/src/lib/rubbers/*.ts）の可読性・型安全性はそのまま維持する。
 */
function vitePluginCompactRubberData(): Plugin {
  const sourceRoot = path.resolve(import.meta.dirname, "client", "src");
  const targetFile = path.resolve(sourceRoot, "lib", "rubberData.ts");

  function loadTs(
    filename: string,
    cache: Map<string, { exports: Record<string, unknown> }>
  ): Record<string, unknown> {
    const resolved = path.resolve(filename);
    const cached = cache.get(resolved);
    if (cached) return cached.exports;
    const mod = { exports: {} as Record<string, unknown> };
    cache.set(resolved, mod);
    const { outputText } = ts.transpileModule(
      fs.readFileSync(resolved, "utf8"),
      {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          target: ts.ScriptTarget.ES2022,
          esModuleInterop: true,
        },
      }
    );
    const req = (specifier: string) => {
      const next =
        (specifier.startsWith("@/")
          ? path.join(sourceRoot, specifier.slice(2))
          : path.resolve(path.dirname(resolved), specifier)) + ".ts";
      return loadTs(next, cache);
    };
    vm.runInNewContext(
      `(function(require,module,exports){${outputText}\n})`,
      {}
    )(req, mod, mod.exports);
    return mod.exports;
  }

  return {
    name: "rubber-index-compact-data",
    apply: "build",
    transform(_code, id) {
      if (path.resolve(id.split("?")[0]) !== targetFile) return null;

      const mod = loadTs(targetFile, new Map());
      const rubbers = mod.rubbers as Array<Record<string, unknown>>;
      const chinaGuideRubberIds = mod.chinaGuideRubberIds;

      const intern = (list: string[], value: string) => {
        const idx = list.indexOf(value);
        if (idx !== -1) return idx;
        list.push(value);
        return list.length - 1;
      };

      const brands: string[] = [];
      const types: string[] = [];
      const hardnesses: string[] = [];
      const countries: string[] = [];
      const styleDict: string[] = [];
      const sources: string[] = [];
      const dates: string[] = [];

      const rows = rubbers.map(r => {
        const row: unknown[] = [
          r.id,
          intern(brands, r.brand as string),
          r.name,
          intern(types, r.type as string),
          r.price ?? null,
          intern(hardnesses, r.hardness as string),
          r.country ? intern(countries, r.country as string) : -1,
          r.discontinued ? 1 : 0,
          r.speed,
          r.spin,
          r.control,
          (r.styles as string[]).map(s => intern(styleDict, s)),
          r.suitableFor,
          intern(sources, r.source as string),
          r.officialNote,
          intern(dates, r.verifiedAt as string),
        ];
        return row;
      });

      return {
        code: [
          `export { sources } from "@/lib/brands";`,
          `const B=${JSON.stringify(brands)};`,
          `const T=${JSON.stringify(types)};`,
          `const H=${JSON.stringify(hardnesses)};`,
          `const C=${JSON.stringify(countries)};`,
          `const S=${JSON.stringify(styleDict)};`,
          `const U=${JSON.stringify(sources)};`,
          `const D=${JSON.stringify(dates)};`,
          `const R=${JSON.stringify(rows)};`,
          `export const rubbers=R.map(r=>{`,
          `  const o={id:r[0],brand:B[r[1]],name:r[2],type:T[r[3]],price:r[4],hardness:H[r[5]],speed:r[8],spin:r[9],control:r[10],styles:r[11].map(i=>S[i]),suitableFor:r[12],source:U[r[13]],officialNote:r[14],verifiedAt:D[r[15]]};`,
          `  if(r[6]!==-1)o.country=C[r[6]];`,
          `  if(r[7])o.discontinued=true;`,
          `  return o;`,
          `});`,
          `export const chinaGuideRubberIds=${JSON.stringify(chinaGuideRubberIds)};`,
        ].join("\n"),
        map: null,
      };
    },
  };
}

export default defineConfig({
  base: IS_GITHUB_PAGES ? "/rubberdb/" : "/",
  plugins: [
    react(),
    tailwindcss(),
    vitePluginProductionCsp(),
    vitePluginCompactRubberData(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "client", "src"),
    },
  },
  envDir: path.resolve(import.meta.dirname),
  root: path.resolve(import.meta.dirname, "client"),
  build: {
    outDir: path.resolve(import.meta.dirname, "dist/public"),
    emptyOutDir: true,
    sourcemap: false,
  },
  server: {
    // 既定の dev サーバーは loopback のみで待ち受ける。
    // LAN へ公開する必要があるときだけ `pnpm dev:lan`（vite --host）を使う。
    host: "127.0.0.1",
    port: 3000,
    strictPort: false,
    fs: {
      strict: true,
      deny: ["**/.*"],
    },
  },
});
