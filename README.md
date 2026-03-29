<!-- Fork of MYNT: Material You New Tab by prem-k-r -->
<h1 align="center">

<a href="https://prem-k-r.github.io/MaterialYouNewTab/"><img src="https://github.com/user-attachments/assets/48c3a9cb-06fa-4c45-92ec-194cdb7c5661" width="58"></a>
<br>
MYNT+Prayer: Material You New Tab with Prayer Times

</h1>

<div align="center">

A personal fork of [MYNT: Material You New Tab](https://github.com/prem-k-r/MaterialYouNewTab) — extending the original with a fully integrated **Islamic Prayer Times widget**, built to match MYNT's Material You design language.

</div>

<div align="center">

![License](https://img.shields.io/github/license/prem-k-r/MaterialYouNewTab)
![Based On](https://img.shields.io/badge/based%20on-MYNT%20v3.3.4-blue)
![Prayer Times](https://img.shields.io/badge/feature-Prayer%20Times-green)

</div>

<p align="center">
  <a href="#-whats-new-in-this-fork">What's New</a> •
  <a href="#-installation-guide">Installation Guide</a> •
  <a href="#-prayer-times-setup">Prayer Times Setup</a> •
  <a href="#-credits">Credits</a> •
  <a href="#-license">License</a>
</p>

<img src="https://i.postimg.cc/CF43Yzj1/material-you-new-Tab-poster.webp" alt="Screenshot" width="100%">

---

## ✨ What's New in This Fork

This fork adds one feature on top of the original MYNT codebase: a **Prayer Times widget** that integrates natively into the new tab page.

### 🕌 Prayer Times Widget

- Displays all **six daily prayer times**: Fajr, Sunrise, Dhuhr, Asr, Maghrib, and Isha
- **Highlights the next upcoming prayer** using MYNT's active accent colour — updates automatically as each prayer passes
- **Dims past prayers** so the current position in the day is always clear at a glance
- On **Fridays**, Dhuhr is automatically relabelled as **Jumu'ah**
- Shows a **countdown** to the next prayer in the widget header (e.g. `2h 15m`)
- Displays the **resolved location name** (e.g. `Greater London`) in the widget footer
- Fetches times from the **[Aladhan API](https://aladhan.com/prayer-times-api)** — free, no API key required
- **Caches results daily** — only fetches once per day, no repeated network calls
- **Auto-refreshes at midnight** for the new day's times
- Widget visibility and all settings **persist across sessions** via localStorage

### ⚙️ Prayer Times Settings

Four configurable options accessible from the MYNT settings panel under **Prayer Times**:

| Setting | Options |
|---|---|
| **Location** | Any city name or `Latitude, Longitude` coordinates |
| **Calculation Method** | ISNA, MWL, Egyptian, Umm Al-Qura, Karachi, Tehran, Gulf, Kuwait, Qatar, Singapore, France, Turkey, Russia, Moonsighting |
| **Madhab (Asr)** | Shafi'i / Maliki / Hanbali (Standard) or Hanafi |
| **High Latitude Rule** | None, Middle of Night, One Seventh of Night, Angle Based |
| **Show Sunrise** | Toggle Sunrise row on or off |
| **24-Hour Format** | Switch between 12hr and 24hr display |

### 🎨 Design Integration

- Widget uses MYNT's `bgLightTint` class for background — matches the clock and weather card styling exactly
- Highlighted prayer pill reads MYNT's live accent colour at render time — changes automatically when you switch themes
- Fully responsive: positioned under the clock on desktop, below the weather card on mobile portrait, compact on landscape

---

## 📥 Installation Guide

This fork runs as an **unpacked extension** (not from the Chrome Web Store). This is intentional — it lets you keep your local file changes without Chrome overwriting them.

### Chromium-Based Browsers (Chrome, Edge, Brave, Opera)

1. **Download this repository** as a ZIP or clone it:

   ```bash
   git clone https://github.com/sheikhkmmtahmid/MaterialYouNewTab.git
   ```

   Or click **Code → Download ZIP** and extract it.

2. Open your browser's extensions page:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`

3. Enable **Developer Mode** (toggle in the top right corner).

4. Click **Load unpacked** and select the extracted folder.

5. Open a new tab — MYNT+Prayer will load as your new tab page.

> [!IMPORTANT]
> Do **not** click "Repair" if Chrome flags the extension as potentially modified. The repair action resets the extension to the Web Store version, removing all local changes including the prayer times feature. Running as unpacked avoids this entirely.

---

## 🕌 Prayer Times Setup

After installing:

1. Open a new tab and click the **settings icon** (pencil / customise button, bottom right)
2. Scroll to **Personalization** → enable the **Prayer Times** toggle
3. Scroll to the **Prayer Times** section that appears below it
4. Enter your **city name** (e.g. `London`) or coordinates (e.g. `51.5, -0.12`) → click **Save**
5. Select your **Calculation Method** → click **Save**
6. Select your **Madhab** → click **Save**
7. Set your **High Latitude Rule** (recommended: *Middle of Night* for UK/Europe) → click **Save**

The widget will appear under the clock on your new tab page immediately.

---

## 🤝 Credits

This fork is built directly on top of **MYNT: Material You New Tab** by [Prem Kumar](https://github.com/prem-k-r/) and [XengShi](https://github.com/XengShi/).

All core functionality — themes, clock, weather, search, shortcuts, bookmarks, AI tools, to-do list, Google apps, backup/restore, and language support — is the original work of the MYNT contributors.

| | |
|---|---|
| **Original project** | [MYNT: Material You New Tab](https://github.com/prem-k-r/MaterialYouNewTab) |
| **Original README** | [README.md](https://github.com/prem-k-r/MaterialYouNewTab/blob/main/README.md) |
| **Original authors** | [Prem Kumar](https://github.com/prem-k-r/) · [XengShi](https://github.com/XengShi/) |
| **Prayer Times API** | [Aladhan.com](https://aladhan.com/prayer-times-api) — free Islamic prayer times API |
| **Geocoding** | [Nominatim / OpenStreetMap](https://nominatim.openstreetmap.org/) — free geocoding |
| **Fork additions** | [Sheikh K. M. M. Tahmid](https://github.com/sheikhkmmtahmid) |

---

## ✨ Original MYNT Features

All features from the original MYNT are preserved in this fork. Full details at the [original README](https://github.com/prem-k-r/MaterialYouNewTab/blob/main/README.md).

- **Integrated Search** — Google, DuckDuckGo, Bing, Brave, YouTube, Wikipedia and more with voice typing
- **Customizable Themes** — colour picker + Material You colour palettes
- **Wallpaper** — upload your own or use daily random images from Lorem Picsum
- **Clock** — analog or digital, 12hr or 24hr
- **Live Weather** — temperature, conditions, humidity, feels like, min/max; °C and °F
- **Quick Shortcuts** — custom shortcuts for instant navigation
- **AI Tools** — ChatGPT, Gemini, Copilot, Claude, DeepSeek, Grok, Perplexity and more
- **To-Do List** — daily tasks with pin support and automatic daily reset
- **Sidebar Bookmarks** — list or grid layout
- **Google Apps** — Gmail, Drive, Docs, Sheets, Slides and more
- **Backup & Reset** — export/import settings as JSON
- **31 Languages** — full i18n support

---

## ❓ Issues and Support

For issues with the **original MYNT features**, please open an issue on the [upstream repository](https://github.com/prem-k-r/MaterialYouNewTab/issues) or join the [Telegram group](https://t.me/Material_You_NewTab).

For issues specific to the **Prayer Times feature** in this fork, open an issue in this repository.

---

## 🛡 Privacy Policy

This fork inherits MYNT's privacy commitments:

- **No ads, no trackers, no data collection**
- All settings, prayer time cache, and preferences are stored **locally in your browser only**
- Prayer time requests are made directly to [aladhan.com](https://aladhan.com) and [nominatim.openstreetmap.org](https://nominatim.openstreetmap.org) — no intermediate servers

---

## 📜 License

Copyright (C) 2024-2026 Prem Kumar

Copyright (C) 2023-2025 XengShi

Prayer Times addition Copyright (C) 2026 Sheikh K. M. M. Tahmid

This project is licensed under the **GNU General Public License v3.0 (GPL-3.0)**. You must not distribute this software, whether original or modified, to any platform without its source code or reference to its original source code. See the [LICENSE](https://github.com/prem-k-r/MaterialYouNewTab/blob/main/LICENSE) file for details.
