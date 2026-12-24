// Gets the version of Doomed that this repo is built with, and adds our changes to it from `patches/`.
import { existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { $ } from "bun";

const REPO = "https://github.com/builtbyfriends/doomed";
const COMMIT = "268341f";

const root = join(import.meta.dir, "..");
const doomed = join(root, "vendor/doomed");

if (existsSync(doomed)) {
  // Work in there that isn't in a patch would be lost.
  const changed = await $`git -C ${doomed} status --porcelain`.text();
  const own = await $`git -C ${doomed} log --oneline patched..HEAD`.nothrow().quiet().text();
  if (changed.trim() || own.trim()) throw new Error("vendor/doomed has changes. Save them as a patch in patches/, or delete vendor/doomed.");
  rmSync(doomed, { recursive: true });
}

// Git keeps no empty folder, so `patches/` is gone when we have none.
const folder = join(root, "patches");
const patches = existsSync(folder) ? readdirSync(folder).sort() : [];

await $`git clone --quiet ${REPO} ${doomed}`;
await $`git -C ${doomed} checkout --quiet -B seven-years ${COMMIT}`;
for (const patch of patches) await $`git -C ${doomed} am --quiet ${join(folder, patch)}`;
await $`git -C ${doomed} tag patched`;
console.log(`Doomed ${COMMIT} is in vendor/doomed, with ${patches.length} of our patches.`);
