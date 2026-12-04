const { spawnSync } = require("node:child_process");
const path = require("node:path");

const mode = process.argv[2] || "headless";
if (!["headed", "headless"].includes(mode)) {
  console.error("Usage: node scripts/run-ui-tests.js [headed|headless]");
  process.exit(2);
}

const jestPath = path.join(__dirname, "..", "node_modules", "jest", "bin", "jest.js");
const result = spawnSync(process.execPath, [jestPath, "--runInBand", "tests/ui"], {
  stdio: "inherit",
  env: { ...process.env, HEADLESS: mode === "headless" ? "1" : "0" }
});
process.exit(result.status ?? 1);
