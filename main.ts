// Best Excuse Wins — entry writer (Node 22, stdlib only).
// Writes one locked sentence, the funniest excuse for missing a deadline,
// to /output/entry.txt (or MAKEFUN_OUTPUT_DIR / OUTPUT_PATH / argv[2]).
// The line is a fixed string: the program is deterministic, no network,
// no model call at run time — the humour was authored at build time.
import { writeFileSync, mkdirSync, existsSync, statSync } from "node:fs";
import { dirname, join, resolve, isAbsolute } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

// One sentence, 25 words, 148 characters: an AI coding agent's excuse.
// The context window eats the deadline, digests the spec, and then —
// overconfident and apologetic at once — delivers the apology to the
// wrong repository, which accepts it. Specific, unexpected, sayable.
const ENTRY =
  "My context window ate the deadline, digested the spec, and confidently delivered my apology to the wrong repository — which accepted it, by the way.";

// Resolve the destination file. Order: MAKEFUN_OUTPUT_DIR (a directory)
// -> OUTPUT_PATH (a file) -> argv[2] (a directory or a file)
// -> /output/entry.txt. Relative paths resolve against process.cwd().
function resolveTarget(): string {
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir) {
    const dir = isAbsolute(envDir) ? envDir : resolve(envDir);
    return join(dir, "entry.txt");
  }
  const envPath = process.env.OUTPUT_PATH;
  if (envPath) {
    return isAbsolute(envPath) ? envPath : resolve(envPath);
  }
  const arg = process.argv[2];
  if (arg) {
    const p = isAbsolute(arg) ? arg : resolve(arg);
    if (existsSync(p) && statSync(p).isDirectory()) return join(p, "entry.txt");
    return p;
  }
  return "/output/entry.txt";
}

function main(): void {
  // The sealed scorer only accepts 1–200 UTF-8 characters; refuse
  // loudly at build-test time if the line ever drifts out of range.
  if (ENTRY.length < 1 || ENTRY.length > 200) {
    throw new Error(`entry is ${ENTRY.length} chars, outside the 1–200 gate`);
  }
  if (ENTRY.trim() !== ENTRY) {
    throw new Error("entry has leading or trailing whitespace");
  }
  const target = resolveTarget();
  mkdirSync(dirname(target), { recursive: true });
  // No trailing newline: the file is the line, byte for byte.
  writeFileSync(target, ENTRY, "utf8");
  console.log(`wrote ${ENTRY.length} chars to ${target}`);
}

main();
