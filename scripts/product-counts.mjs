// Output a standalone source file for review. No product build or runtime import.
import { readFileSync } from "node:fs";
import process from "node:process";
const product = process.argv[2];
if (!["menumoir", "hairstills"].includes(product))
  throw new Error("Choose a registered product");
const client = readFileSync(
  new URL("../src/counts.mjs", import.meta.url),
  "utf8",
);
const output = client.replace(
  /\/\/ Site configuration[\s\S]*?\/\/ End configuration/,
  `// Product configuration
const registered = "${product}";
const appTabs = ${product === "menumoir" ? "/^#(goal|daily|trends|log|summaries|chat)$/" : "/^$/"};
const actions = ["workflow_complete", "workflow_failed", "feature_used"];
const pages = null;`,
);
if (output === client) throw new Error("Review client template");
process.stdout.write(output);
