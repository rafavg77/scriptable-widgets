// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: red; icon-glyph: tree;

/**
 * Christmas Countdown iOS Widget for Scriptable
 *
 * Displays a beautiful, festive countdown to Christmas with real-time days,
 * hours, minutes, holiday season progress, and cheerful greetings.
 *
 * Features:
 *  - Supports Small, Medium, and Large iOS widget sizes.
 *  - 100% Native Stacks & Typography: zero canvas bugs, renders instantly.
 *  - Pure offline execution: zero network requests, zero API keys.
 *  - Smooth native LinearGradient festive background.
 *  - Native stack-based progress bar.
 *  - Rotating holiday quotes and cheer messages.
 *  - Configurable target (Christmas Day Dec 25 vs Christmas Eve Dec 24).
 *
 * @author Rafael Vázquez
 * @license MIT
 */

// ============================================================================
// CONFIGURATION
// ============================================================================

const CONFIG = {
  // Target Christmas Eve (Dec 24, 20:00) or Christmas Day (Dec 25, 00:00)
  targetChristmasEve: false,

  // Start date for the "Holiday Season" progress bar (Month is 0-indexed: 10 = Nov 1)
  seasonStartMonth: 10, // November
  seasonStartDay: 1,

  // Visual theme: "pine-forest" (default), "midnight-winter", or "candy-cane"
  theme: "pine-forest"
};

// ============================================================================
// COLOR PALETTES
// ============================================================================

const THEMES = {
  "pine-forest": {
    bgTop: new Color("#071811"),
    bgBottom: new Color("#112E22"),
    cardBg: new Color("#1B3F30"),
    pillBg: new Color("#245340"),
    accentRed: new Color("#E63946"),
    accentGreen: new Color("#38B000"),
    accentGold: new Color("#FFD166"),
    textWhite: new Color("#FFFFFF"),
    textSub: new Color("#A8C5B9"),
    trackBg: new Color("#0E241A")
  },
  "midnight-winter": {
    bgTop: new Color("#070E1E"),
    bgBottom: new Color("#14223E"),
    cardBg: new Color("#223358"),
    pillBg: new Color("#2E4577"),
    accentRed: new Color("#EF476F"),
    accentGreen: new Color("#06D6A0"),
    accentGold: new Color("#FFD166"),
    textWhite: new Color("#FFFFFF"),
    textSub: new Color("#98A8C7"),
    trackBg: new Color("#0F1A30")
  },
  "candy-cane": {
    bgTop: new Color("#20070A"),
    bgBottom: new Color("#3D0F16"),
    cardBg: new Color("#541620"),
    pillBg: new Color("#721E2C"),
    accentRed: new Color("#FF4D6D"),
    accentGreen: new Color("#52B788"),
    accentGold: new Color("#FFE066"),
    textWhite: new Color("#FFFFFF"),
    textSub: new Color("#DDA1A8"),
    trackBg: new Color("#1A0508")
  }
};

const THEME = THEMES[CONFIG.theme] || THEMES["pine-forest"];

const CHEER_QUOTES = [
  "Tis the season to be jolly! 🎅",
  "Deck the halls with joy! 🎄",
  "Santa is loading the sleigh! 🦌",
  "Warm cider & cozy vibes! ☕",
  "Tidings of comfort & joy! ⭐",
  "Making spirits bright! ✨",
  "Believe in the holiday magic! 🎁",
  "Joy to the world! 🕊️"
];

// ============================================================================
// COUNTDOWN LOGIC
// ============================================================================

function getChristmasCountdown() {
  const now = new Date();
  const currentYear = now.getFullYear();

  let targetYear = currentYear;
  let targetMonth = 11; // December (0-indexed)
  let targetDay = CONFIG.targetChristmasEve ? 24 : 25;
  let targetHour = CONFIG.targetChristmasEve ? 20 : 0;

  let targetDate = new Date(targetYear, targetMonth, targetDay, targetHour, 0, 0);

  // If Christmas has already passed this year, countdown to next year
  if (now.getTime() > targetDate.getTime()) {
    targetYear += 1;
    targetDate = new Date(targetYear, targetMonth, targetDay, targetHour, 0, 0);
  }

  const diffMs = targetDate.getTime() - now.getTime();
  const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = totalMinutes % 60;
  const seconds = totalSeconds % 60;

  // Holiday season progress (e.g. Nov 1 to Dec 25)
  const seasonStart = new Date(targetYear, CONFIG.seasonStartMonth, CONFIG.seasonStartDay, 0, 0, 0);
  let seasonProgress = 0;
  if (now >= seasonStart) {
    const totalSeasonMs = targetDate.getTime() - seasonStart.getTime();
    const elapsedMs = now.getTime() - seasonStart.getTime();
    seasonProgress = Math.min(1, Math.max(0, elapsedMs / totalSeasonMs));
  } else {
    // If before season start, compute yearly Q4 progress
    const yearStart = new Date(targetYear, 0, 1, 0, 0, 0);
    const totalYearMs = targetDate.getTime() - yearStart.getTime();
    const elapsedYearMs = now.getTime() - yearStart.getTime();
    seasonProgress = Math.min(1, Math.max(0, elapsedYearMs / totalYearMs));
  }

  const quoteIndex = Math.floor((days * 3 + hours) % CHEER_QUOTES.length);
  const quote = CHEER_QUOTES[quoteIndex];

  return {
    days,
    hours,
    minutes,
    seconds,
    totalHours,
    targetDate,
    targetYear,
    seasonProgress,
    quote
  };
}

// ============================================================================
// WIDGET BUILDER
// ============================================================================

function createWidget(data) {
  const w = new ListWidget();
  w.url = "scriptable:///run?scriptName=" + encodeURIComponent(Script.name() || "Christmas Countdown");

  // Native hardware-accelerated LinearGradient background
  const gradient = new LinearGradient();
  gradient.colors = [THEME.bgTop, THEME.bgBottom];
  gradient.locations = [0.0, 1.0];
  gradient.startPoint = new Point(0, 0);
  gradient.endPoint = new Point(0, 1);
  w.backgroundGradient = gradient;

  const family = config.widgetFamily || "medium";

  if (family === "small") {
    buildSmallWidget(w, data);
  } else if (family === "large") {
    buildLargeWidget(w, data);
  } else {
    buildMediumWidget(w, data);
  }

  return w;
}

// ----------------------------------------------------------------------------
// Medium Widget Layout (Optimized for iOS Home Screen & in-app preview)
// ----------------------------------------------------------------------------
function buildMediumWidget(w, data) {
  w.setPadding(12, 14, 12, 14);

  const mainRow = w.addStack();
  mainRow.layoutHorizontally();
  mainRow.centerAlignContent();

  // LEFT COLUMN: Prominent Days Card
  const leftCol = mainRow.addStack();
  leftCol.layoutVertically();
  leftCol.centerAlignContent();
  leftCol.backgroundColor = THEME.cardBg;
  leftCol.cornerRadius = 14;
  leftCol.setPadding(10, 12, 10, 12);
  leftCol.size = new Size(114, 120);

  const iconText = leftCol.addText("🎄");
  iconText.font = Font.systemFont(20);
  iconText.centerAlignText();

  leftCol.addSpacer(2);

  const daysNum = leftCol.addText(`${data.days}`);
  daysNum.font = Font.boldSystemFont(38);
  daysNum.textColor = THEME.textWhite;
  daysNum.centerAlignText();
  daysNum.lineLimit = 1;
  daysNum.minimumScaleFactor = 0.8;

  leftCol.addSpacer(1);

  const daysLbl = leftCol.addText("DAYS LEFT");
  daysLbl.font = Font.boldSystemFont(9);
  daysLbl.textColor = THEME.accentGold;
  daysLbl.centerAlignText();

  mainRow.addSpacer(12);

  // RIGHT COLUMN: Breakdown & Cheerful Information
  const rightCol = mainRow.addStack();
  rightCol.layoutVertically();

  // Header Title Row
  const titleRow = rightCol.addStack();
  titleRow.layoutHorizontally();
  titleRow.centerAlignContent();

  const titleText = titleRow.addText("Christmas Countdown");
  titleText.font = Font.boldSystemFont(13);
  titleText.textColor = THEME.textWhite;
  titleText.lineLimit = 1;

  titleRow.addSpacer();

  const targetBadge = titleRow.addStack();
  targetBadge.backgroundColor = THEME.pillBg;
  targetBadge.cornerRadius = 5;
  targetBadge.setPadding(2, 6, 2, 6);
  const targetTxt = targetBadge.addText(CONFIG.targetChristmasEve ? "Dec 24 • Eve" : "Dec 25");
  targetTxt.font = Font.semiboldSystemFont(9.5);
  targetTxt.textColor = THEME.accentGold;

  rightCol.addSpacer(4);

  // Cheerful Quote
  const quoteText = rightCol.addText(data.quote);
  quoteText.font = Font.mediumSystemFont(11);
  quoteText.textColor = THEME.textSub;
  quoteText.lineLimit = 1;
  quoteText.minimumScaleFactor = 0.85;

  rightCol.addSpacer(8);

  // Time Units Row (Hours & Minutes Pills)
  const unitsRow = rightCol.addStack();
  unitsRow.layoutHorizontally();
  unitsRow.centerAlignContent();

  // Hours Pill
  const hrsPill = unitsRow.addStack();
  hrsPill.backgroundColor = THEME.cardBg;
  hrsPill.cornerRadius = 7;
  hrsPill.setPadding(3, 8, 3, 8);
  const hrsVal = hrsPill.addText(`${data.hours}h`);
  hrsVal.font = Font.boldSystemFont(13);
  hrsVal.textColor = THEME.accentRed;
  hrsPill.addSpacer(3);
  const hrsLbl = hrsPill.addText("hours");
  hrsLbl.font = Font.mediumSystemFont(10.5);
  hrsLbl.textColor = THEME.textSub;

  unitsRow.addSpacer(8);

  // Minutes Pill
  const minPill = unitsRow.addStack();
  minPill.backgroundColor = THEME.cardBg;
  minPill.cornerRadius = 7;
  minPill.setPadding(3, 8, 3, 8);
  const minVal = minPill.addText(`${data.minutes}m`);
  minVal.font = Font.boldSystemFont(13);
  minVal.textColor = THEME.accentGreen;
  minPill.addSpacer(3);
  const minLbl = minPill.addText("mins");
  minLbl.font = Font.mediumSystemFont(10.5);
  minLbl.textColor = THEME.textSub;

  rightCol.addSpacer(8);

  // Season Progress Row (Pure Native Stacks)
  const progRow = rightCol.addStack();
  progRow.layoutHorizontally();
  progRow.centerAlignContent();

  const progPct = Math.round(data.seasonProgress * 100);
  const progTxt = progRow.addText(`Season: ${progPct}%`);
  progTxt.font = Font.semiboldSystemFont(9.5);
  progTxt.textColor = THEME.textSub;

  progRow.addSpacer(8);

  // Native Progress Bar
  const barTotalWidth = 110;
  const barHeight = 6;
  const barTrack = progRow.addStack();
  barTrack.backgroundColor = THEME.trackBg;
  barTrack.cornerRadius = 3;
  barTrack.size = new Size(barTotalWidth, barHeight);

  const fillWidth = Math.max(6, Math.round(barTotalWidth * data.seasonProgress));
  const barFill = barTrack.addStack();
  barFill.backgroundColor = THEME.accentGold;
  barFill.cornerRadius = 3;
  barFill.size = new Size(fillWidth, barHeight);

  rightCol.addSpacer(6);

  // Footer Info
  const footerRow = rightCol.addStack();
  footerRow.layoutHorizontally();
  footerRow.centerAlignContent();

  const totalHrsTxt = footerRow.addText(`❄️ ${data.totalHours.toLocaleString()} total hours remaining`);
  totalHrsTxt.font = Font.regularSystemFont(9);
  totalHrsTxt.textColor = THEME.textSub;
}

// ----------------------------------------------------------------------------
// Small Widget Layout
// ----------------------------------------------------------------------------
function buildSmallWidget(w, data) {
  w.setPadding(12, 12, 12, 12);

  // Header row
  const header = w.addStack();
  header.layoutHorizontally();
  header.centerAlignContent();

  const title = header.addText("🎄 Christmas");
  title.font = Font.boldSystemFont(12);
  title.textColor = THEME.accentGold;

  header.addSpacer();

  const dateTxt = header.addText("Dec 25");
  dateTxt.font = Font.semiboldSystemFont(10);
  dateTxt.textColor = THEME.textSub;

  w.addSpacer(6);

  // Big Days Number
  const centerStack = w.addStack();
  centerStack.layoutVertically();
  centerStack.centerAlignContent();

  const numText = centerStack.addText(`${data.days}`);
  numText.font = Font.boldSystemFont(46);
  numText.textColor = THEME.textWhite;
  numText.centerAlignText();
  numText.lineLimit = 1;

  const subText = centerStack.addText("DAYS LEFT");
  subText.font = Font.boldSystemFont(9.5);
  subText.textColor = THEME.accentGold;
  subText.centerAlignText();

  w.addSpacer(6);

  // Progress Bar (Native Stacks)
  const barTrack = w.addStack();
  barTrack.backgroundColor = THEME.trackBg;
  barTrack.cornerRadius = 3;
  barTrack.size = new Size(130, 6);

  const fillWidth = Math.max(6, Math.round(130 * data.seasonProgress));
  const barFill = barTrack.addStack();
  barFill.backgroundColor = THEME.accentRed;
  barFill.cornerRadius = 3;
  barFill.size = new Size(fillWidth, 6);

  w.addSpacer(6);

  // Bottom Hours Pill
  const footerPill = w.addStack();
  footerPill.backgroundColor = THEME.cardBg;
  footerPill.cornerRadius = 6;
  footerPill.setPadding(3, 6, 3, 6);
  footerPill.centerAlignContent();

  const hrsText = footerPill.addText(`🎅 ${data.hours}h ${data.minutes}m left`);
  hrsText.font = Font.semiboldSystemFont(10);
  hrsText.textColor = THEME.textWhite;
  hrsText.lineLimit = 1;
}

// ----------------------------------------------------------------------------
// Large Widget Layout
// ----------------------------------------------------------------------------
function buildLargeWidget(w, data) {
  w.setPadding(16, 16, 16, 16);

  // Header
  const header = w.addStack();
  header.layoutHorizontally();
  header.centerAlignContent();

  const title = header.addText("🎄 The Christmas Countdown ✨");
  title.font = Font.boldSystemFont(15);
  title.textColor = THEME.accentGold;

  header.addSpacer();

  const yearBadge = header.addStack();
  yearBadge.backgroundColor = THEME.pillBg;
  yearBadge.cornerRadius = 6;
  yearBadge.setPadding(3, 8, 3, 8);
  const yearTxt = yearBadge.addText(`Dec 25, ${data.targetYear}`);
  yearTxt.font = Font.boldSystemFont(11);
  yearTxt.textColor = THEME.textWhite;

  w.addSpacer(12);

  // Countdown Grid: 4 Cards
  const grid = w.addStack();
  grid.layoutHorizontally();
  grid.centerAlignContent();

  const createCard = (val, label, color) => {
    const card = grid.addStack();
    card.layoutVertically();
    card.centerAlignContent();
    card.backgroundColor = THEME.cardBg;
    card.cornerRadius = 10;
    card.setPadding(10, 6, 10, 6);
    card.size = new Size(68, 66);

    const valTxt = card.addText(`${val}`);
    valTxt.font = Font.boldSystemFont(24);
    valTxt.textColor = color;
    valTxt.centerAlignText();

    const lblTxt = card.addText(label);
    lblTxt.font = Font.boldSystemFont(9);
    lblTxt.textColor = THEME.textSub;
    lblTxt.centerAlignText();
  };

  createCard(data.days, "DAYS", THEME.textWhite);
  grid.addSpacer(8);
  createCard(data.hours, "HOURS", THEME.accentRed);
  grid.addSpacer(8);
  createCard(data.minutes, "MINS", THEME.accentGreen);
  grid.addSpacer(8);
  createCard(data.seconds, "SECS", THEME.accentGold);

  w.addSpacer(12);

  // Quote Card
  const quoteCard = w.addStack();
  quoteCard.backgroundColor = THEME.cardBg;
  quoteCard.cornerRadius = 10;
  quoteCard.setPadding(10, 12, 10, 12);
  quoteCard.layoutHorizontally();
  quoteCard.centerAlignContent();

  const qTxt = quoteCard.addText(`✨ "${data.quote}"`);
  qTxt.font = Font.mediumSystemFont(12);
  qTxt.textColor = THEME.textWhite;

  w.addSpacer(12);

  // Progress Section
  const progHeader = w.addStack();
  progHeader.layoutHorizontally();
  const pTitle = progHeader.addText("Holiday Season Progress");
  pTitle.font = Font.semiboldSystemFont(11);
  pTitle.textColor = THEME.textSub;
  progHeader.addSpacer();
  const pVal = progHeader.addText(`${Math.round(data.seasonProgress * 100)}%`);
  pVal.font = Font.boldSystemFont(11);
  pVal.textColor = THEME.accentGold;

  w.addSpacer(4);

  const barTrack = w.addStack();
  barTrack.backgroundColor = THEME.trackBg;
  barTrack.cornerRadius = 4;
  barTrack.size = new Size(300, 8);

  const fillWidth = Math.max(8, Math.round(300 * data.seasonProgress));
  const barFill = barTrack.addStack();
  barFill.backgroundColor = THEME.accentGold;
  barFill.cornerRadius = 4;
  barFill.size = new Size(fillWidth, 8);

  w.addSpacer(12);

  // Checklist
  const listCard = w.addStack();
  listCard.backgroundColor = THEME.cardBg;
  listCard.cornerRadius = 10;
  listCard.setPadding(10, 12, 10, 12);
  listCard.layoutVertically();

  const addItem = (emoji, text) => {
    const row = listCard.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();
    const e = row.addText(`${emoji} `);
    e.font = Font.systemFont(11);
    const t = row.addText(text);
    t.font = Font.regularSystemFont(11);
    t.textColor = THEME.textSub;
    listCard.addSpacer(4);
  };

  addItem("🎁", "Gift shopping & wrapping underway");
  addItem("🍪", "Baking holiday treats & cookies");
  addItem("🎶", "Playing Christmas classics on repeat");
}

// ============================================================================
// MAIN EXECUTION
// ============================================================================

async function main() {
  const data = getChristmasCountdown();
  const widget = createWidget(data);

  if (config.runsInWidget) {
    Script.setWidget(widget);
  } else {
    const family = config.widgetFamily || "medium";
    if (family === "small") {
      await widget.presentSmall();
    } else if (family === "large") {
      await widget.presentLarge();
    } else {
      await widget.presentMedium();
    }
  }

  Script.complete();
}

await main();
