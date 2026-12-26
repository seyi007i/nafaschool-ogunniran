import { readFileSync } from "node:fs";
import { posix as path } from "node:path";

const lock = JSON.parse(readFileSync(new URL("../package-lock.json", import.meta.url), "utf8"));
const packages = lock.packages;
const allowedLicenses = new Set([
  "0BSD",
  "Apache-2.0",
  "BlueOak-1.0.0",
  "BSD-2-Clause",
  "BSD-3-Clause",
  "CC0-1.0",
  "CC-BY-4.0",
  "ISC",
  "MIT",
  "MPL-2.0",
  "Python-2.0",
  "Unlicense",
]);

function resolvePackage(fromPath, name) {
  let directory = fromPath;
  while (directory) {
    const candidate = directory.endsWith("/node_modules")
      ? `${directory}/${name}`
      : `${directory}/node_modules/${name}`;
    if (packages[candidate]) return candidate;
    directory = path.dirname(directory);
    if (directory === ".") directory = "";
  }
  const rootCandidate = `node_modules/${name}`;
  return packages[rootCandidate] ? rootCandidate : undefined;
}

function isAllowedLicense(license) {
  if (typeof license !== "string") return false;
  const alternatives = license.split(/\s+OR\s+/i);
  return alternatives.some((alternative) => {
    const tokens = alternative.match(/[A-Za-z0-9.+-]+/g)?.filter(
      (token) => !["AND", "WITH"].includes(token),
    ) ?? [];
    return tokens.length > 0 && tokens.every((token) => allowedLicenses.has(token));
  });
}

const queue = [];
const client = packages.client;
if (!client) throw new Error("The client workspace is missing from package-lock.json.");
for (const name of Object.keys({
  ...client.dependencies,
  ...client.devDependencies,
})) {
  const resolved = resolvePackage("client", name);
  if (!resolved) throw new Error(`Could not resolve client dependency ${name}.`);
  queue.push(resolved);
}

const visited = new Set();
const failures = [];
while (queue.length > 0) {
  const packagePath = queue.pop();
  if (!packagePath || visited.has(packagePath)) continue;
  visited.add(packagePath);
  const entry = packages[packagePath];
  if (!entry) {
    failures.push(`${packagePath}: missing lockfile entry`);
    continue;
  }

  if (!isAllowedLicense(entry.license)) {
    failures.push(`${packagePath}@${entry.version}: disallowed or missing license (${entry.license ?? "unknown"})`);
  }

  for (const dependencyName of Object.keys({
    ...entry.dependencies,
    ...entry.optionalDependencies,
    ...entry.peerDependencies,
  })) {
    const resolved = resolvePackage(packagePath, dependencyName);
    if (resolved) queue.push(resolved);
  }
}

if (failures.length > 0) {
  console.error("Client dependency license check failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`License check passed for ${visited.size} resolved client packages.`);
}
