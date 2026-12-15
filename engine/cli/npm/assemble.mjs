// Assembles the npm packages of the Dolos CLI in a directory, ready for `npm pack`:
// the launcher @dodona/dolos, or the package of one platform with its binary.
//
//   node assemble.mjs launcher <version> <out-dir>
//   node assemble.mjs platform <platform> <binary> <version> <out-dir>
//
// <platform> is the suffix of an optional dependency of the launcher, for example linux-x64-gnu.

import { chmodSync, copyFileSync, cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const launcherDir = join(import.meta.dirname, "dolos");
const repositoryRoot = join(import.meta.dirname, "../../..");
const launcher = JSON.parse(readFileSync(join(launcherDir, "package.json"), "utf8"));

const [command, ...args] = process.argv.slice(2);
if (command === "launcher" && args.length === 2) {
  assembleLauncher(...args);
} else if (command === "platform" && args.length === 4) {
  assemblePlatform(...args);
} else {
  fail("usage: assemble.mjs launcher <version> <out-dir> | platform <platform> <binary> <version> <out-dir>");
}

function assembleLauncher(version, outDir) {
  cpSync(launcherDir, outDir, { recursive: true });
  const optionalDependencies = Object.fromEntries(
    Object.keys(launcher.optionalDependencies).map((name) => [name, version]),
  );
  writePackage(outDir, { ...launcher, version, optionalDependencies });
  copyFileSync(join(repositoryRoot, "README.md"), join(outDir, "README.md"));
}

function assemblePlatform(platform, binary, version, outDir) {
  const name = `@dodona/dolos-${platform}`;
  if (!(name in launcher.optionalDependencies)) {
    fail(`unknown platform ${platform}: ${name} is not an optional dependency of the launcher`);
  }

  // The platform names have the form <os>-<cpu> or <os>-<cpu>-<abi>, with the values of Node.js.
  const [os, cpu, abi] = platform.split("-");
  const executable = os === "win32" ? "dolos.exe" : "dolos";
  mkdirSync(outDir, { recursive: true });
  writePackage(outDir, {
    name,
    version,
    description: `The ${platform} binary of @dodona/dolos.`,
    homepage: launcher.homepage,
    license: launcher.license,
    repository: launcher.repository,
    os: [os],
    cpu: [cpu],
    ...(os === "linux" && { libc: [abi === "gnu" ? "glibc" : "musl"] }),
    files: [executable],
  });
  copyFileSync(binary, join(outDir, executable));
  chmodSync(join(outDir, executable), 0o755);
}

function writePackage(outDir, manifest) {
  writeFileSync(join(outDir, "package.json"), `${JSON.stringify(manifest, null, 2)}\n`);
  copyFileSync(join(repositoryRoot, "LICENSE"), join(outDir, "LICENSE"));
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
