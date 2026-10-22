# iOS Scriptable Widgets Collection

[![iOS](https://img.shields.io/badge/iOS-16%2B-blue?logo=apple)](https://apps.apple.com/app/scriptable/id1405459188)
[![Scriptable](https://img.shields.io/badge/Scriptable-Ready-brightgreen)](https://scriptable.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A curated collection of beautifully crafted, standalone, privacy-first **iOS Widgets** for [Scriptable](https://scriptable.app).

All widgets in this repository run 100% locally on your iPhone, require **no Mac or Xcode**, and have **zero third-party tracking or cloud dependencies**.

---

## 🎄 Widget Catalog

### 1. Christmas Countdown Widget (`widgets/ChristmasCountdown.js`)

A festive, dynamic countdown widget celebrating the holiday season with twinkling snowflakes, real-time days, hours, and minutes, holiday season progress bar, and rotating cheer quotes.

```text
+------------------------------------------------+
| +----------+  Christmas Countdown       Dec 25 |
| |    🎄    |  "Tis the season to be jolly! 🎅" |
| |    63    |                                   |
| |DAYS LEFT |  [12 hours] [45 mins]             |
| +----------+  Season: 82% [========--]         |
+------------------------------------------------+
```

#### Highlights
- **Dynamic Snowfall Particle Generator:** Procedurally generates glowing snowflakes using native `DrawContext` canvases.
- **Multi-Size Layouts:** Optimized for **Small**, **Medium**, and **Large** iOS widget families.
- **Season Progress Bar:** Visualizes elapsed time throughout the holiday season (November through Christmas).
- **Three Holiday Themes:**
  - `pine-forest`: Deep evergreen and gold (default)
  - `midnight-winter`: Frosty navy and cyan
  - `candy-cane`: Holiday red and warm cream
- **Zero Network Latency:** 100% offline calculations with automatic roll-over to next year.

#### Installation (2 Minutes)
1. Install [Scriptable](https://apps.apple.com/app/scriptable/id1405459188) from the App Store on your iPhone.
2. Open and copy [`widgets/ChristmasCountdown.js`](widgets/ChristmasCountdown.js) (or use the [Raw Link](https://raw.githubusercontent.com/rafavg77/scriptable-widgets/main/widgets/ChristmasCountdown.js)).
3. In Scriptable, tap the **`+`** button, paste the code, and name it **`Christmas Countdown`**.
4. Go to your iPhone Home Screen, long-press, tap **`+`**, choose **Scriptable** (Small, Medium, or Large), and select **`Christmas Countdown`**.

---

## Repository Structure

```text
.
├── widgets/
│   └── ChristmasCountdown.js    # Christmas countdown widget for Small, Medium & Large
├── test/
│   └── test_countdown.mjs       # Unit tests for countdown math and season calculations
├── package.json                 # Project configuration & pnpm test scripts
├── LICENSE                      # MIT License
└── README.md                    # Documentation & setup guide
```

---

## Development & Testing

This project uses [pnpm](https://pnpm.io) for script execution:

```bash
# Run unit tests
pnpm test

# Check syntax across all widgets
pnpm lint
```

---

## License

This repository is licensed under the [MIT License](LICENSE).
