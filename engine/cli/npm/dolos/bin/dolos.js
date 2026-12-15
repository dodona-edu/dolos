#!/usr/bin/env node
// Runs the Dolos binary from the platform package that npm installed for this system.
"use strict";

const { spawnSync } = require("node:child_process");

function platformPackage() {
  const { platform, arch } = process;
  if (platform === "linux") {
    const libc = process.report.getReport().header.glibcVersionRuntime ? "gnu" : "musl";
    return `@dodona/dolos-linux-${arch}-${libc}`;
  }
  if (platform === "win32") {
    return `@dodona/dolos-win32-${arch}-msvc`;
  }
  return `@dodona/dolos-${platform}-${arch}`;
}

const name = platformPackage();
const executable = process.platform === "win32" ? "dolos.exe" : "dolos";

let binary;
try {
  binary = require.resolve(`${name}/${executable}`);
} catch {
  console.error(
    `error: the package ${name} is not installed. ` +
      "Dolos has no binary for this platform, or npm skipped the optional dependencies. " +
      "Reinstall @dodona/dolos without --omit=optional.",
  );
  process.exit(1);
}

const result = spawnSync(binary, process.argv.slice(2), { stdio: "inherit" });
if (result.error) {
  throw result.error;
}
if (result.signal) {
  process.kill(process.pid, result.signal);
}
process.exitCode = result.status;
