import { readFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { strict as assert } from "node:assert";

// Only the maintainer's sync command contacts GitHub. The site uses a local snapshot.
export function localTag() {
  const read = (name) =>
    readFileSync(new URL("../zweihander/" + name, import.meta.url), "utf8");
  const tag = read("README.md").match(
    /\*\*Status:\*\* (v\d+\.\d+\.\d+)\b/,
  )?.[1];
  assert.ok(tag, "Missing Zweihander status in README.md");
  const changelog = read("CHANGELOG.md").match(/^## (\d+\.\d+\.\d+)\s*$/m)?.[1];
  const workspace = read("Cargo.toml")
    .split("[workspace.package]")[1]
    ?.split("\n[")[0];
  const version = workspace?.match(/^version\s*=\s*"([^"]+)"/m)?.[1];
  assert.match(
    read("crates/zwei-tui/Cargo.toml"),
    /^version\.workspace\s*=\s*true\s*$/m,
  );
  assert.equal(tag, "v" + changelog, "Product changelog differs from README");
  assert.equal(tag, "v" + version, "TUI version differs from README");
  return tag;
}

if (import.meta.main) {
  const tag = localTag();
  const latest = JSON.parse(
    execFileSync(
      "gh",
      [
        "release",
        "view",
        "--repo",
        "aangwijaya/zweihander",
        "--json",
        "tagName,assets",
      ],
      { encoding: "utf8" },
    ),
  );
  assert.equal(
    tag,
    latest.tagName,
    "Local product sources differ from the latest GitHub release",
  );
  writeFileSync(
    new URL("./src/lib/product.json", import.meta.url),
    JSON.stringify(
      {
        tag,
        quickInstall: ["install.sh", "install.ps1"].every((name) =>
          latest.assets.some((asset) => asset.name === name),
        ),
      },
      null,
      2,
    ) + "\n",
  );
  console.log("Zweihander " + tag);
}
