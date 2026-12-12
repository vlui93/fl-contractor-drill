# KICKOFF: FL Chapter 489 drill, setup and launch

Hand this folder to Claude Code with: "Read KICKOFF.md and run it."

## Goal

Ship the free Florida contractor exam drill (one static page) to GitHub Pages, wired to a Google Sheet event log and a feedback Form, so the 30-day validation test in LAUNCH.md can run. Nothing gets built beyond what's here. The test decides whether there's more.

## Rules for Claude Code

- Never create accounts, accept terms, or enter passwords. Steps marked **HUMAN** are Victor's. Stop, tell him exactly what to do in one short message, and wait.
- Never edit `src/index.template.html` question content. The 20 answers were hand-checked against the 2026 Florida Statutes. Layout or config changes only.
- `index.html` is generated. Change the template or `config.json`, then run `node scripts/apply-config.mjs`.
- Keep `.clasp.json` and `.clasprc.json` out of git (already in `.gitignore`).
- Everything in `config.json` is public by design (URLs only), so it gets committed.

## Repo layout

```
src/index.template.html   page source with REPLACE_WITH_* tokens
index.html                generated, served by GitHub Pages
config.example.json       copy to config.json and fill in
scripts/apply-config.mjs  builds index.html from template + config
apps-script/Code.gs       Sheet event log (doPost) + setup() that creates the feedback Form
apps-script/appsscript.json  web app manifest (execute as owner, anyone can POST)
LAUNCH.md                 pass marks and distribution plan
```

## Steps

### 0. Move into place

Create `~/Coding Projects/fl-contractor-drill/` and copy this folder's contents in. Run `git init -b main`. Add a row to `~/Claude/Projects/PROJECTS.md` under Experiments: name "FL contractor drill", status "Validation MVP, launching", location, git remote (after step 1), live URL, map file `KICKOFF.md`.

### 1. GitHub repo and Pages

Check `gh auth status`. If not logged in, **HUMAN**: run `gh auth login`.

```
cp config.example.json config.json
node scripts/apply-config.mjs
git add -A && git commit -m "Chapter 489 drill MVP"
gh repo create vlui93/fl-contractor-drill --public --source . --push
gh api -X POST repos/vlui93/fl-contractor-drill/pages -f "source[branch]=main" -f "source[path]=/"
```

Wait for the build (`gh api repos/vlui93/fl-contractor-drill/pages` shows status "built"), then confirm `https://vlui93.github.io/fl-contractor-drill/` returns 200.

### 2. Sheet, event log and feedback Form (Apps Script via clasp)

Use pinned clasp 2.4.2 so the commands below are stable: `npx @google/clasp@2.4.2 <command>`.

**HUMAN** (one time): turn on the Apps Script API at https://script.google.com/home/usersettings, then run `npx @google/clasp@2.4.2 login` and approve in the browser.

```
npx @google/clasp@2.4.2 create --type sheets --title "FL drill events" --rootDir apps-script
npx @google/clasp@2.4.2 push -f
```

`create` makes a new Google Sheet with the script bound to it, and prints both URLs. Give Victor the Sheet URL.

**HUMAN** (one time, about 1 minute): open the script (`npx @google/clasp@2.4.2 open`), choose the `setup` function, click Run, and approve the permissions. The log prints `FEEDBACK_FORM_URL=...`. Paste that URL back to Claude Code.

Then deploy the web app:

```
npx @google/clasp@2.4.2 deploy --description "v1"
```

The web app URL is `https://script.google.com/macros/s/<deploymentId>/exec`. Smoke test:

```
curl -sL "<webapp-url>"                       # expect: alive
curl -sL -X POST "<webapp-url>" -H "Content-Type: text/plain" \
  -d '{"event":"smoke_test","ts":"setup"}'     # expect: ok
```

Ask Victor to confirm a `smoke_test` row appeared in the Sheet, then delete that row.

Put the web app URL in `config.json` as `eventEndpoint` and the Form URL as `feedbackFormUrl`.

### 3. GoatCounter

**HUMAN**: sign up at https://www.goatcounter.com with site code `fl-contractor-drill` (or any free code) and send the code to Claude Code. Put it in `config.json` as `goatcounterCode`.

### 4. Affiliate link

**HUMAN**: apply to the Contractor Book Warehouse affiliate program (https://contractorbookwarehouse.com/affiliates/). Once approved, send your affiliate link to their Florida Business and Finance book set. Until then, leave `affiliateUrl` empty. The page falls back to the plain store link, which still measures click intent.

### 5. Rebuild and publish

```
node scripts/apply-config.mjs
git add -A && git commit -m "Wire analytics, event log, feedback form" && git push
```

Final checks on the live URL:

1. The page loads on a phone-width viewport.
2. Run the drill to the end. Confirm `drill_start` and `drill_finish` rows appear in the Sheet.
3. Submit a test email. Confirm an `email_submit` row, then delete the test rows.
4. Click the book-set link. Confirm an `affiliate_click` row.
5. The feedback link opens the Form.
6. View source: no `REPLACE_WITH_` tokens, and the canonical URL is the live URL.

### 6. Hand back

Report to Victor in five lines or fewer: the live URL, the Sheet URL, the Form URL, anything still pending (usually the affiliate approval), and the next action: post the drill using the copy in LAUNCH.md section 6.

## After launch (not part of this run)

Once the Sheet has a week of data, set up a weekly Cowork scheduled task. It reads the Sheet through the Google Sheets connector, computes finish rate, email rate, affiliate click rate and total emails against the LAUNCH.md pass marks, and writes a one-paragraph scorecard to outputs/ every Monday.
