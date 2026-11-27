// Checks rules/rules.json with the app's own parser code: no dropped format, and every bundled sample still parses as expected.
// Usage: npm run check:rules   (app path: ../Budget-Watch, or set BW_APP_PATH; exits 1 on failure)
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = join(dirname(fileURLToPath(import.meta.url)), "..");
const app = resolve(process.env.BW_APP_PATH ?? join(here, "../Budget-Watch"));
const rulesFile = process.argv[2] ?? join(here, "rules/rules.json"); // optional path, used to test a temporary copy

// The app's parsers import "@/..." (its path alias). Point it at the app's files.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) return nextResolve(pathToFileURL(join(app, `${specifier.slice(2)}.ts`)).href, context);
    return nextResolve(specifier, context);
  },
});
const load = (file) => import(pathToFileURL(join(app, file)).href);
const { parseNotification } = await load("lib/notificationParser.ts");
const { prepareRules } = await load("lib/parserRules.ts");
const { bundledRules } = await load("data/parserRules.ts");

let failed = false;

// a) the accepted / dropped report
let remote;
try {
  remote = JSON.parse(readFileSync(rulesFile, "utf8"));
} catch (error) {
  console.log(`✗ ${rulesFile} is not valid JSON: ${error.message}`);
  process.exit(1);
}
const { rules, report } = prepareRules(remote);
console.log(`Accepted formats: ${report.accepted.length ? report.accepted.join(", ") : "none"}`);
// b) any dropped entry is a failure
for (const { id, reason } of report.dropped) {
  console.log(`✗ dropped "${id}": ${reason}`);
  failed = true;
}

// c) every bundled sample must still work with the merged rules, unless a bundled format is overridden or disabled on purpose
const bundledIds = new Set((bundledRules.formats ?? []).map((format) => format.id));
const overridden = (remote.formats ?? []).map((format) => format.id).filter((id) => bundledIds.has(id));
if (overridden.length) console.log(`Overrides bundled formats: ${overridden.join(", ")}`);

const samples = JSON.parse(readFileSync(join(app, "scripts/parser-samples/notifications.json"), "utf8"));
const sorted = (value) => JSON.stringify(value, value ? Object.keys(value).sort() : undefined);
let passed = 0;
for (const sample of samples) {
  const captured = { title: sample.title, text: sample.text, postedAt: new Date("2026-11-28T12:00:00").getTime() };
  const result = parseNotification(captured, sample.defaultCurrency, rules);
  const { date, ...fields } = result ?? {};
  if (sorted(result === null ? null : fields) === sorted(sample.expected)) {
    passed += 1;
  } else if (overridden.length) {
    console.log(`~ changed on purpose: ${sample.name}`);
  } else {
    console.log(`✗ ${sample.name}\n    expected: ${JSON.stringify(sample.expected)}\n    actual:   ${JSON.stringify(result)}`);
    failed = true;
  }
}
console.log(`${passed} of ${samples.length} bundled samples unchanged`);
console.log(failed ? "FAILED" : "OK");
process.exit(failed ? 1 : 0);
