// Read exactly the calendar a logged-out visitor sees. No GitHub token is needed.
const { execFileSync } = require("node:child_process");
const { mkdirSync, writeFileSync } = require("node:fs");
const assert = require("node:assert/strict");
const url = "https://github.com/users/yuxinww/contributions";

function parseCalendar(html) {
  const headline = html.match(/id="js-contribution-activity-description"[^>]*>\s*([\d,]+)\s+contribution/i);
  assert(headline, "Missing calendar total");
  const counts = new Map();
  for (const [, id, n] of html.matchAll(
    /<tool-tip\b[^>]*\bfor="(contribution-day-[^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on\b/gi,
  )) {
    counts.set(id, n === "No" ? 0 : Number(n.replaceAll(",", "")));
  }
  const days = [];
  for (const [cell] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/g)) {
    const date = cell.match(/data-date="(\d{4}-\d{2}-\d{2})"/)?.[1];
    const id = cell.match(/\bid="([^"]+)"/)?.[1];
    const count = counts.get(id);
    assert(date && Number.isSafeInteger(count) && count >= 0, "Invalid calendar cell");
    days.push({ date, count });
  }
  days.sort((a, b) => a.date.localeCompare(b.date));
  assert(days.length && days.length === counts.size, "Incomplete calendar");
  for (let i = 1; i < days.length; i++) {
    assert.equal(
      Date.parse(days[i].date) - Date.parse(days[i - 1].date),
      86400000,
      "Gap or duplicate in calendar",
    );
  }
  assert.equal(
    days.reduce((n, d) => n + d.count, 0),
    Number(headline[1].replaceAll(",", "")),
    "Calendar total mismatch",
  );
  return days;
}

function readCalendar(suffix) {
  const html = execFileSync(
    "curl",
    [
      "--fail",
      "--silent",
      "--show-error",
      "--retry",
      "3",
      "--max-time",
      "30",
      "-H",
      "Accept-Language: en-US",
      url + suffix,
    ],
    { encoding: "utf8", maxBuffer: 4 * 1024 * 1024 },
  );
  return parseCalendar(html);
}

function recentDays(read = readCalendar) {
  const calendar = read("");
  assert(calendar.length >= 365, "Truncated yearly calendar");
  let active = calendar.filter((d) => d.count);
  // Keep all nine islands even if the oldest active day leaves the yearly grid.
  let before = calendar[0].date;
  while (active.length < 9 && before > "2026-01-01") {
    const year = new Date(Date.parse(before) - 86400000).getUTCFullYear();
    const past = read("?from=" + year + "-01-01&to=" + year + "-12-31");
    active = [...past.filter((d) => d.count && d.date < before), ...active];
    before = year + "-01-01";
  }
  assert(active.length >= 9, "Fewer than nine public activity dates. Retaining the last good map.");
  return active.slice(-9);
}

if (require.main === module) {
  const days = recentDays();
  mkdirSync("output", { recursive: true });
  writeFileSync("output/days.json", JSON.stringify(days, null, 2) + "\n");
  console.log(days);
}

module.exports = { parseCalendar, recentDays };
