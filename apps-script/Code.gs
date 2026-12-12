// Bound to the "FL drill events" Sheet.
// setup(): run once from the editor. Authorises the script, writes headers, creates the feedback Form.
// doPost(): receives events from the drill page and appends a row.

const HEADERS = ["ts", "event", "email", "score", "total_ms"];

function setup() {
  const ss = SpreadsheetApp.getActive();
  const sheet = ss.getSheets()[0];
  sheet.setName("events");
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  sheet.setFrozenRows(1);

  const props = PropertiesService.getScriptProperties();
  let formUrl = props.getProperty("FEEDBACK_FORM_URL");
  if (!formUrl) {
    const form = FormApp.create("FL Chapter 489 drill: report an error");
    form.setDescription("Spotted a wrong answer? Tell me which one and why. Every correction gets logged and fixed.");
    form.addTextItem().setTitle("Which question? (paste the question or the section, e.g. 489.126(2)(a)1.)").setRequired(true);
    form.addParagraphTextItem().setTitle("What's wrong with it?").setRequired(true);
    form.addTextItem().setTitle("Your email (optional, if you'd like a reply)");
    form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
    formUrl = form.getPublishedUrl();
    props.setProperty("FEEDBACK_FORM_URL", formUrl);
  }
  Logger.log("FEEDBACK_FORM_URL=" + formUrl);
  return formUrl;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(5000);
  try {
    const d = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActive().getSheetByName("events");
    sheet.appendRow([
      d.ts || new Date().toISOString(),
      String(d.event || "").slice(0, 40),
      String(d.email || "").slice(0, 200),
      d.score === undefined ? "" : d.score,
      d.total_ms === undefined ? "" : d.total_ms,
    ]);
    return ContentService.createTextOutput("ok");
  } catch (err) {
    return ContentService.createTextOutput("error");
  } finally {
    lock.releaseLock();
  }
}

// Health check: opening the web app URL in a browser should show "alive".
function doGet() {
  return ContentService.createTextOutput("alive");
}
