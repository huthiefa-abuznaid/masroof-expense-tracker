import path from "node:path";
// Local Windows Application Control blocks native SWC. Resolve the WASM fallback explicitly.
if (process.platform === "win32")
  process.env.NEXT_TEST_WASM_DIR = path.resolve(
    "node_modules/@next/swc-wasm-nodejs",
  );
const config = { devIndicators: false, agentRules: false };
export default config;
