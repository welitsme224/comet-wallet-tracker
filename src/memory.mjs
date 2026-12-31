// Use the same project key for Codex MCP and the starter kit. Keep session saves manual.
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";

process.chdir(resolve(import.meta.dirname, ".."));
const key = process.env.ZG_API_KEY || (existsSync(".env") && parseEnv(readFileSync(".env", "utf8")).ZG_API_KEY);
if (!key) {
  console.error("Isi ZG_API_KEY di .env proyek Advent.");
  process.exit(2);
}

const result = spawnSync("0gm-memory", process.argv.slice(2), {
  stdio: "inherit",
  env: {
    ...process.env,
    ZGM_MEMORY_KEY: key,
    ZGM_MEMORY_HOME: resolve("data", "0gm-memory"),
    ZGM_MEMORY_BASE_URL: "https://router-api.0g.ai/v1",
    ZGM_MEMORY_MODEL: "0gm-2.0",
  },
});
if (result.error) console.error(result.error.code === "ENOENT" ? "Jalankan uv tool install 0gm-memory" : result.error.message);
process.exitCode = result.status ?? 1;
