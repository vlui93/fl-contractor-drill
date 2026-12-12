// Builds index.html from src/index.template.html using config.json.
// Usage: node scripts/apply-config.mjs
// Empty config values are allowed: the page still works, that feature is just off.

import { readFileSync, writeFileSync, existsSync } from "node:fs";

const cfgPath = existsSync("config.json") ? "config.json" : "config.example.json";
const cfg = JSON.parse(readFileSync(cfgPath, "utf8"));
let html = readFileSync("src/index.template.html", "utf8");

const swap = (token, value) => {
  if (!html.includes(token)) throw new Error(`Token missing from template: ${token}`);
  html = html.split(token).join(value);
};

swap("REPLACE_WITH_LIVE_URL", cfg.liveUrl || "");
swap("REPLACE_WITH_EVENT_ENDPOINT", cfg.eventEndpoint || "");
swap("REPLACE_WITH_AFFILIATE_URL", cfg.affiliateUrl || "https://contractorbookwarehouse.com/");
swap("REPLACE_WITH_FEEDBACK_FORM_URL", cfg.feedbackFormUrl || "#");
swap(
  "<!-- GOATCOUNTER_SNIPPET -->",
  cfg.goatcounterCode
    ? `<script data-goatcounter="https://${cfg.goatcounterCode}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>`
    : "<!-- GoatCounter not configured -->"
);

if (/REPLACE_WITH_|GOATCOUNTER_SNIPPET/.test(html)) throw new Error("Unreplaced token left in output");
writeFileSync("index.html", html);

const off = Object.entries(cfg).filter(([, v]) => !v).map(([k]) => k);
console.log(`index.html built from ${cfgPath}.` + (off.length ? ` Not set yet: ${off.join(", ")}` : " All values set."));
