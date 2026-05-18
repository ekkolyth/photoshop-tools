import { access, cp, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { transform } from "@swc/core";
import { glob } from "tinyglobby";
import { defineConfig } from "tsdown";

const entries = await glob("modules/src/*/index.ts");

if (entries.length === 0) {
  throw new Error("No scripts found at modules/src/*/index.ts");
}

async function dirExists(path: string): Promise<boolean> {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

export default defineConfig(
  entries.map((entry) => {
    const name = entry.split("/")[2];
    if (!name) {
      throw new Error(`Could not derive script name from entry: ${entry}`);
    }
    const assetsDir = `modules/src/${name}/assets`;
    const outDir = `plugins/${name}`;
    const outFile = `${outDir}/${name}.jsx`;
    return {
      entry: { [name]: entry },
      outDir,
      format: "iife" as const,
      target: "es5",
      platform: "neutral" as const,
      dts: false,
      sourcemap: false,
      clean: true,
      alias: {
        "@lib": resolve("modules/lib"),
        "@type": resolve("modules/types"),
        "@test": resolve("modules/test"),
      },
      outputOptions: {
        banner: "#target photoshop",
        entryFileNames: "[name].jsx",
      },
      onSuccess: async () => {
        if (await dirExists(assetsDir)) {
          await cp(assetsDir, outDir, { recursive: true });
        }
        // Lower the remaining const/let/arrow constructs that rolldown's
        // beta ES5 path doesn't handle. SWC has solid ES5 lowering.
        const source = await readFile(outFile, "utf8");
        const bannerEnd = source.indexOf("\n");
        const banner = source.slice(0, bannerEnd + 1);
        const body = source.slice(bannerEnd + 1);
        const result = await transform(body, {
          jsc: {
            target: "es5",
            parser: { syntax: "ecmascript" },
          },
          module: { type: "commonjs", strict: false, noInterop: true },
          isModule: false,
          minify: false,
        });
        await writeFile(outFile, banner + result.code);
      },
    };
  }),
);
