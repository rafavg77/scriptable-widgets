import test from "node:test";
import assert from "node:assert/strict";

function calculateCountdown(nowDate, targetChristmasEve = false, seasonStartMonth = 10, seasonStartDay = 1) {
  const currentYear = nowDate.getFullYear();
  let targetYear = currentYear;
  let targetMonth = 11; // December (0-indexed)
  let targetDay = targetChristmasEve ? 24 : 25;
  let targetHour = targetChristmasEve ? 20 : 0;

  let targetDate = new Date(targetYear, targetMonth, targetDay, targetHour, 0, 0);

  if (nowDate.getTime() > targetDate.getTime()) {
    targetYear += 1;
    targetDate = new Date(targetYear, targetMonth, targetDay, targetHour, 0, 0);
  }

  const diffMs = targetDate.getTime() - nowDate.getTime();
  const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = totalMinutes % 60;
  const seconds = totalSeconds % 60;

  const seasonStartDate = new Date(targetYear, seasonStartMonth, seasonStartDay, 0, 0, 0);
  let seasonProgress = 0;
  if (nowDate >= seasonStartDate) {
    const totalSeasonMs = targetDate.getTime() - seasonStartDate.getTime();
    const elapsedMs = nowDate.getTime() - seasonStartDate.getTime();
    seasonProgress = Math.min(1, Math.max(0, elapsedMs / totalSeasonMs));
  }

  return { days, hours, minutes, seconds, totalHours, targetYear, targetDate, seasonProgress };
}

test("Countdown to Christmas Day from late October", () => {
  const now = new Date(2026, 9, 22, 12, 0, 0); // Oct 22, 2026 12:00
  const result = calculateCountdown(now, false);

  assert.equal(result.targetYear, 2026);
  assert.equal(result.targetDate.getDate(), 25);
  assert.equal(result.targetDate.getMonth(), 11);
  assert.ok(result.days >= 63 && result.days <= 64, `Expected ~63-64 days, got ${result.days}`);
  assert.equal(result.hours, 12);
  assert.equal(result.minutes, 0);
});

test("Countdown rolls over to next year after Christmas passes", () => {
  const dayAfterChristmas = new Date(2026, 11, 26, 10, 0, 0); // Dec 26, 2026
  const result = calculateCountdown(dayAfterChristmas, false);

  assert.equal(result.targetYear, 2027);
  assert.equal(result.targetDate.getFullYear(), 2027);
  assert.equal(result.days, 363);
});

test("Countdown targets Christmas Eve (Nochebuena) when enabled", () => {
  const now = new Date(2026, 11, 24, 10, 0, 0); // Dec 24, 2026 10:00
  const result = calculateCountdown(now, true);

  assert.equal(result.days, 0);
  assert.equal(result.hours, 10); // 10:00 to 20:00 = 10 hours
  assert.equal(result.targetDate.getDate(), 24);
});

test("Season progress is calculated accurately", () => {
  const start = new Date(2026, 10, 1, 0, 0, 0); // Nov 1
  const mid = new Date(2026, 11, 1, 0, 0, 0);   // Dec 1
  const result = calculateCountdown(mid, false, 10, 1);

  assert.ok(result.seasonProgress > 0.5 && result.seasonProgress < 0.75, `Expected ~60% progress, got ${result.seasonProgress}`);
});
