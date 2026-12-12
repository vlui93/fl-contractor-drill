# Launch checklist: Chapter 489 lookup drill

The MVP is one page, built from `src/index.template.html`. Total cost is $0. Sections 1 to 5 are now automated by KICKOFF.md for Claude Code. Read them here only if you'd rather set things up by hand. Sections 6 to 8 still apply.

## 1. Hosting (10 min)

Create a public GitHub repo under vlui93 (for example `fl-contractor-drill`), add `index.html`, and turn on GitHub Pages, same as Trip Split. Put the live URL into the `canonical` tag at the top of the file.

## 2. Event log to a Google Sheet (15 min)

This records drill starts, finishes, email signups and affiliate clicks in one Sheet I can read and report on.

Create a Sheet called "FL drill events" with headers in row 1: `ts, event, email, score, total_ms`. Then Extensions → Apps Script, paste this, and deploy as a web app (execute as you, access: anyone):

```javascript
function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  SpreadsheetApp.getActive().getSheets()[0]
    .appendRow([d.ts, d.event, d.email || "", d.score ?? "", d.total_ms ?? ""]);
  return ContentService.createTextOutput("ok");
}
```

Paste the web app URL into `CONFIG.eventEndpoint` in `index.html`.

## 3. Page analytics (5 min)

Sign up at goatcounter.com (free, cookie-free, so no consent banner). Uncomment the script line at the bottom of `index.html` and replace YOURCODE. This gives visits and referrers. The Sheet gives the funnel.

## 4. Affiliate link (10 min)

Apply to the Contractor Book Warehouse affiliate program (up to 10%, 30-day cookie). Replace `REPLACE_WITH_AFFILIATE_URL` with your link to their Florida Business and Finance set. Until you're approved, a plain link still measures click intent.

## 5. Feedback link (5 min)

Make a two-question Google Form ("Which question?", "What's wrong?") and replace `REPLACE_WITH_FEEDBACK_FORM_URL`.

## 6. Distribution (week 1)

Post in two or three places. Read each community's rules first. r/Construction's sidebar bans "market research", so frame it as a free resource, not a survey.

> I'm studying how people prep for the Florida contractor Business and Finance exam and built a free 20-question drill on Chapter 489. Every answer links to the exact statute section and quotes it. No sign-up. If any answer is wrong, tell me and I'll fix it: [link]

Places: Contractor Talk's licensing forum, HVAC-Talk's Florida thread, Facebook groups for Florida contractor exam study, r/Construction (if the rules allow it).

## 7. Pass marks (decided now, judged at day 30)

| Signal | Pass | Why it matters |
|---|---|---|
| Finish rate (finishes ÷ starts) | 40% or more | Do people find it useful? |
| Email rate (emails ÷ finishes) | 15% or more | Do they want more of it? |
| Affiliate click rate (clicks ÷ finishes) | 10% or more | Does free traffic reach the money? This is the gauntlet's open question. |
| Emails at day 30 | 100 or more | Is there enough demand to bother scaling? |

All four pass: build the full Business and Finance trainer. Usage passes but affiliate clicks fail: the thin-wallet kill was right, so switch to the course-affiliate pivot or stop. Usage fails: stop and write it up.

## 8. Automation once it's live

When the Sheet has data, ask me to set up a weekly scheduled task. It reads the Sheet through the Google Sheets connector, computes the four rates above against the pass marks, and drops a one-paragraph scorecard into outputs/ every Monday. It also goes straight into Saturday's Build Diary draft as material.
