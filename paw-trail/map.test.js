const test = require("node:test");
const assert = require("node:assert/strict");
const { parseCalendar, recentDays } = require("./calendar");
const { createCanvas, Path2D } = require("@napi-rs/canvas");
const pawTrail = require("./scene");
globalThis.Path2D = Path2D;

test("reads by cell ID, rejects partial calendars and inconsistent totals", () => {
  const html = `<h2 id="js-contribution-activity-description">1,200 contributions</h2>
    <td id="contribution-day-b" data-date="2027-01-01"></td>
    <td data-date="2026-12-31" id="contribution-day-a"></td>
    <tool-tip for="contribution-day-a">No contributions on December 31st.</tool-tip>
    <tool-tip for="contribution-day-b">1,200 contributions on January 1st.</tool-tip>`;
  assert.deepEqual(parseCalendar(html), [
    { date: "2026-12-31", count: 0 },
    { date: "2027-01-01", count: 1200 },
  ]);
  assert.throws(() => parseCalendar(html.replace("1,200", "20")));
  assert.throws(() => parseCalendar(html.replace("No contributions", "Unknown")));
  assert.throws(() => parseCalendar(html.replace("2027-01-01", "2027-01-02")));
  assert.throws(() => parseCalendar("<html>unavailable</html>"));
});

test("slides the nine-day window, backfilling earlier years without counting overlaps", () => {
  const calendar = Array.from({ length: 365 }, (_, i) => ({
    date: new Date(Date.UTC(2027, 0, i + 1)).toISOString().slice(0, 10),
    count: i % 40 === 0 ? 1 : 0,
  }));
  assert.equal(recentDays(() => calendar)[0].date, "2027-02-10");
  calendar[0].count = calendar[40].count = 0;
  const days = recentDays((query) =>
    query
      ? [
          { date: "2026-12-29", count: 3 },
          { date: "2027-01-01", count: 5 },
        ]
      : calendar,
  );
  assert.equal(days.length, 9);
  assert.equal(days[0].date, "2026-12-29");
  assert.equal(days[1].date, "2027-03-22");
  assert.throws(() => recentDays((query) => (query ? [] : calendar)));
});

test("landing scores, year label, most recent peak, and seamless loop", () => {
  const days = [1, 9, 2, 3, 1, 7, 3, 9, 1].map((count, i) => ({
    date: new Date(Date.UTC(2026, 11, 25 + i)).toISOString().slice(0, 10),
    count,
  }));
  const stage = createCanvas(2002, 786);
  const background = createCanvas(2002, 786);
  background.getContext("2d").fillRect(0, 0, 2002, 786);
  const scene = pawTrail(stage, background, days, createCanvas);
  assert.equal(scene.peakIndex, 7);
  assert.equal(scene.yearLabel, "2026-27");
  let total = 0;
  scene.times.forEach((t, i) => {
    if (i) assert.equal(scene.render(t - 0.01).total, total);
    total += days[i].count;
    assert.deepEqual(scene.render(t), { active: i, total });
  });
  assert.equal(scene.total, total);
  scene.render(0);
  const first = Buffer.from(stage.data());
  scene.render(scene.lengthSec - 0.05);
  scene.render(scene.lengthSec);
  assert.ok(first.equals(stage.data()));
});
