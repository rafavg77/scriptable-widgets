// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: red; icon-glyph: tree;

/**
 * Christmas Countdown iOS Widget for Scriptable
 *
 * Displays a beautiful, festive countdown to Christmas with real-time days,
 * hours, minutes, dynamic snowflakes, holiday season progress, and cheerful greetings.
 *
 * Features:
 *  - Supports Small, Medium, and Large iOS widget sizes.
 *  - Pure offline execution: 100% reliable, zero network requests, zero API keys.
 *  - Dynamic snowfall background rendered with DrawContext.
 *  - Holiday season progress bar.
 *  - Cheerful rotating holiday quotes.
 *  - Configurable target (Christmas Day Dec 25 vs Christmas Eve / Nochebuena Dec 24).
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

  // Render dynamic glowing snow particles in background
  drawSnowflakes: true,

  // Number of snowflakes to draw (20-40 recommended)
  snowflakeCount: 28,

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
    bgGradientTop: new Color("#0B1B15"),
    bgGradientBottom: new Color("#163228"),
    cardBg: new Color("#1D4135", 0.75),
    cardBorder: new Color("#2A5949", 0.6),
    accentRed: new Color("#E63946"),
    accentGreen: new Color("#38B000"),
    accentGold: new Color("#FFD166"),
    textPrimary: new Color("#FFFFFF"),
    textSecondary: new Color("#A3C2B6"),
    trackBg: new Color("#11241C")
  },
  "midnight-winter": {
    bgGradientTop: new Color("#0A1128"),
    bgGradientBottom: new Color("#1C2541"),
    cardBg: new Color("#283457", 0.7),
    cardBorder: new Color("#3A4B7C", 0.6),
    accentRed: new Color("#EF476F"),
    accentGreen: new Color("#06D6A0"),
    accentGold: new Color("#FFD166"),
    textPrimary: new Color("#FFFFFF"),
    textSecondary: new Color("#8E9AAF"),
    trackBg: new Color("#151D33")
  },
  "candy-cane": {
    bgGradientTop: new Color("#2B0B0E"),
    bgGradientBottom: new Color("#4A151B"),
    cardBg: new Color("#611D25", 0.75),
    cardBorder: new Color("#852833", 0.6),
    accentRed: new Color("#FF4D6D"),
    accentGreen: new Color("#52B788"),
    accentGold: new Color("#FFE066"),
    textPrimary: new Color("#FFFFFF"),
    textSecondary: new Color("#DDA1A5"),
    trackBg: new Color("#22080B")
  }
};

const THEME = THEMES[CONFIG.theme] || THEMES["pine-forest"];

const CHEER_QUOTES = [
  "Tis the season to be jolly! 🎅",
  "Deck the halls with joy! 🎄",
  "Santa is loading the sleigh! 🦌",
  "Warm cider & cozy vibes! ☕",
  "Tidings of comfort and joy! ⭐",
  "Making spirits bright! ✨",
  "Peace on Earth & good will! 🕊️",
  "Believe in the holiday magic! 🎁"
];

// ============================================================================
// COUNTDOWN LOGIC
// ============================================================================

function getChristmasCountdown() {
  const now = new Date();
  const currentYear = now.getFullYear();

  // Determine target date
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

  // Decompose diff into days, hours, minutes, seconds
  const totalSeconds = Math.max(0, Math.floor(diffMs / 1000));
  const totalMinutes = Math.floor(totalSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const minutes = totalMinutes % 60;
  const seconds = totalSeconds % 60;

  // Calculate holiday season progress
  const seasonStartDate = new Date(targetYear, CONFIG.seasonStartMonth, CONFIG.seasonStartDay, 0, 0, 0);
  let seasonProgress = 0;
  if (now >= seasonStartDate) {
    const totalSeasonMs = targetDate.getTime() - seasonStartDate.getTime();
    const elapsedMs = now.getTime() - seasonStartDate.getTime();
    seasonProgress = Math.min(1, Math.max(0, elapsedMs / totalSeasonMs));
  }

  // Pick quote of the day
  const quoteIndex = Math.floor((days * 7 + hours) % CHEER_QUOTES.length);
  const quote = CHEER_QUOTES[quoteIndex];

  const isChristmas = days === 0 && hours === 0 && minutes === 0;

  return {
    days,
    hours,
    minutes,
    seconds,
    totalHours,
    targetDate,
    targetYear,
    seasonProgress,
    quote,
    isChristmas
  };
}

// ============================================================================
// DRAWING HELPERS (SNOWFLAKES & PROGRESS BARS)
// ============================================================================

function createBackgroundWithSnow(width, height) {
  const ctx = new DrawContext();
  ctx.size = new Size(width, height);
  ctx.opaque = true;
  ctx.respectScreenScale = true;

  // 1. Draw smooth vertical gradient
  // Draw base background
  ctx.setFillColor(THEME.bgGradientTop);
  ctx.fillRect(new Rect(0, 0, width, height));

  // Gradient transition steps
  const steps = 30;
  for (let i = 0; i < steps; i++) {
    const ratio = i / steps;
    const y = ratio * height;
    const h = height / steps + 1;
    // Blend colors
    ctx.setFillColor(new Color(
      THEME.bgGradientBottom.red,
      THEME.bgGradientBottom.green,
      THEME.bgGradientBottom.blue,
      ratio * 0.95
    ));
    ctx.fillRect(new Rect(0, y, width, h));
  }

  // 2. Draw twinkling snowflakes if enabled
  if (CONFIG.drawSnowflakes) {
    // Deterministic pseudo-random seed based on current hour
    const d = new Date();
    let seed = d.getDate() * 100 + d.getHours();

    function pseudoRandom() {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    }

    for (let i = 0; i < CONFIG.snowflakeCount; i++) {
      const x = pseudoRandom() * width;
      const y = pseudoRandom() * height;
      const radius = 1.0 + pseudoRandom() * 2.6;
      const alpha = 0.25 + pseudoRandom() * 0.55;

      ctx.setFillColor(new Color(1, 1, 1, alpha));
      ctx.fillEllipse(new Rect(x - radius, y - radius, radius * 2, radius * 2));
    }
  }

  return ctx.getImage();
}

function drawProgressBar(progress, width, height) {
  const ctx = new DrawContext();
  ctx.size = new Size(width, height);
  ctx.opaque = false;
  ctx.respectScreenScale = true;

  const cornerRadius = height / 2;

  // Background track
  const trackPath = new Path();
  trackPath.addRoundedRect(new Rect(0, 0, width, height), cornerRadius, cornerRadius);
  ctx.addPath(trackPath);
  ctx.setFillColor(THEME.trackBg);
  ctx.fillPath();

  // Active fill
  const fillWidth = Math.max(height, width * Math.min(1, Math.max(0, progress)));
  const fillPath = new Path();
  fillPath.addRoundedRect(new Rect(0, 0, fillWidth, height), cornerRadius, cornerRadius);
  ctx.addPath(fillPath);
  ctx.setFillColor(THEME.accentGold);
  ctx.fillPath();

  return ctx.getImage();
}

// ============================================================================
// WIDGET BUILDERS
// ============================================================================

function createWidget(data) {
  const w = new ListWidget();
  w.url = "scriptable:///run?scriptName=" + encodeURIComponent(Script.name() || "Christmas Countdown");

  const family = config.widgetFamily || "medium";

  // Approximate dimensions for rendering background canvas
  const canvasWidth = family === "small" ? 320 : family === "medium" ? 680 : 680;
  const canvasHeight = family === "small" ? 320 : family === "medium" ? 320 : 680;
  w.backgroundImage = createBackgroundWithSnow(canvasWidth, canvasHeight);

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
// Small Widget Layout
// ----------------------------------------------------------------------------
function buildSmallWidget(w, data) {
  w.setPadding(12, 14, 12, 14);

  // Header row
  const header = w.addStack();
  header.layoutHorizontally();
  header.centerAlignContent();

  const title = header.addText("🎄 Christmas");
  title.font = Font.boldSystemFont(12);
  title.textColor = THEME.accentGold;

  header.addSpacer();

  const star = header.addText("⭐");
  star.font = Font.systemFont(11);

  w.addSpacer(4);

  // Big Days Number
  const centerStack = w.addStack();
  centerStack.layoutVertically();
  centerStack.centerAlignContent();

  const numText = centerStack.addText(`${data.days}`);
  numText.font = Font.boldSystemFont(46);
  numText.textColor = THEME.textPrimary;
  numText.centerAlignText();

  const subText = centerStack.addText("DAYS TO GO");
  subText.font = Font.boldSystemFont(9.5);
  subText.textColor = THEME.accentRed;
  subText.centerAlignText();

  w.addSpacer(6);

  // Progress Bar
  const barImg = drawProgressBar(data.seasonProgress, 240, 8);
  const barWidget = w.addImage(barImg);
  barWidget.applyFillingContentMode();

  w.addSpacer(6);

  // Bottom Pill
  const footerPill = w.addStack();
  footerPill.backgroundColor = THEME.cardBg;
  footerPill.cornerRadius = 6;
  footerPill.setPadding(3, 8, 3, 8);
  footerPill.layoutHorizontally();
  footerPill.centerAlignContent();

  const hrsText = footerPill.addText(`🎅 ${data.hours}h ${data.minutes}m left`);
  hrsText.font = Font.semiboldSystemFont(10);
  hrsText.textColor = THEME.textSecondary;
}

// ----------------------------------------------------------------------------
// Medium Widget Layout
// ----------------------------------------------------------------------------
function buildMediumWidget(w, data) {
  w.setPadding(14, 16, 14, 16);

  const mainRow = w.addStack();
  mainRow.layoutHorizontally();
  mainRow.centerAlignContent();

  // LEFT COLUMN: Prominent Days Badge
  const leftCol = mainRow.addStack();
  leftCol.layoutVertically();
  leftCol.centerAlignContent();
  leftCol.backgroundColor = THEME.cardBg;
  leftCol.cornerRadius = 14;
  leftCol.setPadding(10, 14, 10, 14);
  leftCol.size = new Size(116, 122);

  const treeTop = leftCol.addText("🎄");
  treeTop.font = Font.systemFont(20);
  treeTop.centerAlignText();

  leftCol.addSpacer(2);

  const bigDays = leftCol.addText(`${data.days}`);
  bigDays.font = Font.boldSystemFont(40);
  bigDays.textColor = THEME.textPrimary;
  bigDays.centerAlignText();

  const daysLabel = leftCol.addText("DAYS LEFT");
  daysLabel.font = Font.boldSystemFont(9);
  daysLabel.textColor = THEME.accentGold;
  daysLabel.centerAlignText();

  mainRow.addSpacer(14);

  // RIGHT COLUMN: Detailed Countdown & Season Progress
  const rightCol = mainRow.addStack();
  rightCol.layoutVertically();

  // Top Title & Quote
  const titleRow = rightCol.addStack();
  titleRow.layoutHorizontally();
  titleRow.centerAlignContent();

  const titleTxt = titleRow.addText("Christmas Countdown");
  titleTxt.font = Font.boldSystemFont(13);
  titleTxt.textColor = THEME.textPrimary;

  titleRow.addSpacer();

  const targetBadge = titleRow.addStack();
  targetBadge.backgroundColor = THEME.cardBg;
  targetBadge.cornerRadius = 5;
  targetBadge.setPadding(2, 6, 2, 6);
  const targetTxt = targetBadge.addText(CONFIG.targetChristmasEve ? "Dec 24 • Eve" : "Dec 25");
  targetTxt.font = Font.semiboldSystemFont(9.5);
  targetTxt.textColor = THEME.accentGold;

  rightCol.addSpacer(3);

  const quoteTxt = rightCol.addText(data.quote);
  quoteTxt.font = Font.mediumSystemFont(10.5);
  quoteTxt.textColor = THEME.textSecondary;

  rightCol.addSpacer(8);

  // Time Units Row (Cards for Hours & Minutes)
  const unitsRow = rightCol.addStack();
  unitsRow.layoutHorizontally();
  unitsRow.centerAlignContent();

  // Hours Card
  const hrsCard = unitsRow.addStack();
  hrsCard.backgroundColor = THEME.cardBg;
  hrsCard.cornerRadius = 8;
  hrsCard.setPadding(4, 10, 4, 10);
  const hrsVal = hrsCard.addText(`${data.hours}`);
  hrsVal.font = Font.boldSystemFont(15);
  hrsVal.textColor = THEME.accentRed;
  hrsCard.addSpacer(3);
  const hrsLbl = hrsCard.addText("hours");
  hrsLbl.font = Font.mediumSystemFont(11);
  hrsLbl.textColor = THEME.textSecondary;

  unitsRow.addSpacer(8);

  // Minutes Card
  const minCard = unitsRow.addStack();
  minCard.backgroundColor = THEME.cardBg;
  minCard.cornerRadius = 8;
  minCard.setPadding(4, 10, 4, 10);
  const minVal = minCard.addText(`${data.minutes}`);
  minVal.font = Font.boldSystemFont(15);
  minVal.textColor = THEME.accentGreen;
  minCard.addSpacer(3);
  const minLbl = minCard.addText("mins");
  minLbl.font = Font.mediumSystemFont(11);
  minLbl.textColor = THEME.textSecondary;

  rightCol.addSpacer(8);

  // Season Progress Bar
  const progRow = rightCol.addStack();
  progRow.layoutHorizontally();
  progRow.centerAlignContent();

  const progPct = Math.round(data.seasonProgress * 100);
  const progLbl = progRow.addText(`Season: ${progPct}%`);
  progLbl.font = Font.semiboldSystemFont(9.5);
  progLbl.textColor = THEME.textSecondary;

  progRow.addSpacer(6);

  const barImg = drawProgressBar(data.seasonProgress, 130, 6);
  const barWidget = progRow.addImage(barImg);
  barWidget.applyFillingContentMode();
}

// ----------------------------------------------------------------------------
// Large Widget Layout
// ----------------------------------------------------------------------------
function buildLargeWidget(w, data) {
  w.setPadding(18, 18, 18, 18);

  // Header
  const header = w.addStack();
  header.layoutHorizontally();
  header.centerAlignContent();

  const title = header.addText("🎄 The Christmas Countdown");
  title.font = Font.boldSystemFont(16);
  title.textColor = THEME.accentGold;

  header.addSpacer();

  const yearBadge = header.addStack();
  yearBadge.backgroundColor = THEME.cardBg;
  yearBadge.cornerRadius = 6;
  yearBadge.setPadding(3, 8, 3, 8);
  const yearTxt = yearBadge.addText(`Dec 25, ${data.targetYear}`);
  yearTxt.font = Font.boldSystemFont(11);
  yearTxt.textColor = THEME.textPrimary;

  w.addSpacer(12);

  // Big Countdown Grid: 4 Cards (Days, Hours, Minutes, Seconds)
  const grid = w.addStack();
  grid.layoutHorizontally();
  grid.centerAlignContent();

  const createUnitCard = (val, label, color) => {
    const card = grid.addStack();
    card.layoutVertically();
    card.centerAlignContent();
    card.backgroundColor = THEME.cardBg;
    card.cornerRadius = 12;
    card.setPadding(12, 6, 12, 6);
    card.size = new Size(68, 72);

    const valTxt = card.addText(`${val}`);
    valTxt.font = Font.boldSystemFont(26);
    valTxt.textColor = color;
    valTxt.centerAlignText();

    const lblTxt = card.addText(label);
    lblTxt.font = Font.boldSystemFont(9.5);
    lblTxt.textColor = THEME.textSecondary;
    lblTxt.centerAlignText();
  };

  createUnitCard(data.days, "DAYS", THEME.textPrimary);
  grid.addSpacer(8);
  createUnitCard(data.hours, "HOURS", THEME.accentRed);
  grid.addSpacer(8);
  createUnitCard(data.minutes, "MINUTES", THEME.accentGreen);
  grid.addSpacer(8);
  createUnitCard(data.seconds, "SECONDS", THEME.accentGold);

  w.addSpacer(14);

  // Cheerful Quote Card
  const quoteCard = w.addStack();
  quoteCard.backgroundColor = THEME.cardBg;
  quoteCard.cornerRadius = 10;
  quoteCard.setPadding(10, 14, 10, 14);
  quoteCard.layoutHorizontally();
  quoteCard.centerAlignContent();

  const quoteTxt = quoteCard.addText(`✨ "${data.quote}"`);
  quoteTxt.font = Font.mediumSystemFont(12);
  quoteTxt.textColor = THEME.textPrimary;

  w.addSpacer(14);

  // Holiday Progress Section
  const progHeader = w.addStack();
  progHeader.layoutHorizontally();
  const pTitle = progHeader.addText("Holiday Season Progress");
  pTitle.font = Font.semiboldSystemFont(11);
  pTitle.textColor = THEME.textSecondary;
  progHeader.addSpacer();
  const pVal = progHeader.addText(`${Math.round(data.seasonProgress * 100)}%`);
  pVal.font = Font.boldSystemFont(11);
  pVal.textColor = THEME.accentGold;

  w.addSpacer(4);
  const barImg = drawProgressBar(data.seasonProgress, 300, 10);
  const barWidget = w.addImage(barImg);
  barWidget.applyFillingContentMode();

  w.addSpacer(12);

  // Festive Checklist
  const listCard = w.addStack();
  listCard.backgroundColor = THEME.cardBg;
  listCard.cornerRadius = 10;
  listCard.setPadding(10, 12, 10, 12);
  listCard.layoutVertically();

  const addCheckItem = (emoji, text) => {
    const row = listCard.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();
    const e = row.addText(`${emoji} `);
    e.font = Font.systemFont(11);
    const t = row.addText(text);
    t.font = Font.regularSystemFont(11);
    t.textColor = THEME.textSecondary;
    listCard.addSpacer(4);
  };

  addCheckItem("🎁", "Gift shopping & wrapping underway");
  addCheckItem("🍪", "Baking holiday treats & cookies");
  addCheckItem("🎶", "Playing Christmas classics on repeat");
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
