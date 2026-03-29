/*
    Material You New Tab — Prayer Times Widget
    Copyright (c) 2024-2026 Prem, 2023-2025 XengShi
    Licensed under the GNU General Public License v3.0 (GPL-3.0)

    Uses the Aladhan.com API (free, no key required):
    https://aladhan.com/prayer-times-api
*/

(function () {
    "use strict";

    // ─── Storage keys (pt_ prefix avoids collision with MYNT's save-load-states.js)
    const SK = {
        enabled:     "pt_enabled",
        location:    "pt_location",
        method:      "pt_method",     // Aladhan method id e.g. "2"
        madhab:      "pt_madhab",     // 0=Shafi/Maliki/Hanbali, 1=Hanafi
        latRule:     "pt_latRule",    // 0=None,1=MiddleOfNight,2=OneSeventh,3=AngleBased
        showSunrise: "pt_showSunrise",
        use24hr:     "pt_24hr",
        cache:       "pt_cache",
    };

    const PRAYER_NAMES = ["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"];
    const API_BASE     = "https://api.aladhan.com/v1/timings";

    // ─── Storage helpers ──────────────────────────────────────────────────────
    function get(key, fallback) {
        if (fallback === undefined) fallback = null;
        try { var v = localStorage.getItem(key); return v !== null ? v : fallback; }
        catch(e) { return fallback; }
    }
    function set(key, value) {
        try { localStorage.setItem(key, String(value)); } catch(e) {}
    }
    function getBool(key, fallback) {
        if (fallback === undefined) fallback = false;
        var v = get(key, null);
        if (v === null) return fallback;
        return v === "true";
    }
    function bust() {
        try { localStorage.removeItem(SK.cache); } catch(e) {}
    }
    // Read MYNT's accent colour by sampling a known .accentColor element
    function getAccentColor() {
        var el = document.querySelector(".accentColor");
        if (!el) return "#5c6bc0";
        var style = window.getComputedStyle(el);
        // SVG elements use 'fill', HTML elements use 'background-color' or 'color'
        return style.fill || style.backgroundColor || style.color || "#5c6bc0";
    }

    function todayStr() {
        var d = new Date();
        return d.getDate() + "-" + (d.getMonth()+1) + "-" + d.getFullYear();
    }

    // ─── DOM refs ─────────────────────────────────────────────────────────────
    var widget        = document.getElementById("prayerTimesWidget");
    var checkbox      = document.getElementById("prayerTimesCheckbox");
    var locInput      = document.getElementById("prayerLoc");
    var saveLocBtn    = document.getElementById("savePrayerLoc");
    var methodSel     = document.getElementById("prayerMethodSelect");
    var saveMethodBtn = document.getElementById("savePrayerMethod");
    var sunriseChk    = document.getElementById("prayerShowSunriseCheckbox");
    var use24Chk      = document.getElementById("prayer24hrCheckbox");
    var nextLabel     = document.getElementById("prayerNextLabel");
    var locLabel      = document.getElementById("prayerLocationLabel");
    var sunriseRow    = document.getElementById("prayer-Sunrise");
    var madhabSel     = document.getElementById("prayerMadhabSelect");
    var saveMadhabBtn = document.getElementById("savePrayerMadhab");
    var latSel        = document.getElementById("prayerLatitudeSelect");
    var saveLatBtn    = document.getElementById("savePrayerLatitude");

    // ─── Geocode ──────────────────────────────────────────────────────────────
    function geocode(query) {
        var m = query.match(/^\s*(-?\d+\.?\d*)\s*,\s*(-?\d+\.?\d*)\s*$/);
        if (m) {
            var lat = parseFloat(m[1]), lon = parseFloat(m[2]);
            var revUrl = "https://nominatim.openstreetmap.org/reverse?lat=" + lat + "&lon=" + lon + "&format=json";
            return fetch(revUrl, { headers: { "Accept-Language": "en" } })
                .then(function(r) { return r.ok ? r.json() : null; })
                .then(function(data) {
                    var name = query.trim();
                    if (data && data.address) {
                        name = data.address.city || data.address.town || data.address.village || data.address.county || name;
                    }
                    return { lat: lat, lon: lon, displayName: name };
                })
                .catch(function() { return { lat: lat, lon: lon, displayName: query.trim() }; });
        }
        var url = "https://nominatim.openstreetmap.org/search?q=" + encodeURIComponent(query) + "&format=json&limit=1";
        return fetch(url, { headers: { "Accept-Language": "en" } })
            .then(function(r) { if (!r.ok) throw new Error("Geocode error"); return r.json(); })
            .then(function(data) {
                if (!data.length) throw new Error("Location not found: " + query);
                var addr = data[0].display_name.split(",");
                return {
                    lat: parseFloat(data[0].lat),
                    lon: parseFloat(data[0].lon),
                    displayName: addr[0].trim()
                };
            });
    }

    // ─── Fetch Aladhan ────────────────────────────────────────────────────────
    function fetchTimings(lat, lon, method, madhab, latRule) {
        var url = API_BASE + "/" + todayStr()
            + "?latitude=" + lat
            + "&longitude=" + lon
            + "&method=" + (method || "2")
            + "&school=" + (madhab || "0")
            + "&latitudeAdjustmentMethod=" + (latRule || "1");
        return fetch(url)
            .then(function(r) { if (!r.ok) throw new Error("Aladhan error " + r.status); return r.json(); })
            .then(function(json) {
                if (json.code !== 200) throw new Error(json.status || "API error");
                return json.data.timings;
            });
    }

    // ─── Format time ──────────────────────────────────────────────────────────
    function clean(hhmm) { return hhmm.replace(/\s*\(.*\)/, "").trim(); }
    function fmt(hhmm, use24) {
        var parts = clean(hhmm).split(":").map(Number);
        var h = parts[0], m = parts[1];
        if (use24) return String(h).padStart(2,"0") + ":" + String(m).padStart(2,"0");
        var ap = h >= 12 ? "PM" : "AM";
        return (h % 12 || 12) + ":" + String(m).padStart(2,"0") + " " + ap;
    }
    function toMin(hhmm) {
        var parts = clean(hhmm).split(":").map(Number);
        return parts[0] * 60 + parts[1];
    }

    // ─── Render ───────────────────────────────────────────────────────────────
    function render(timings, use24, showSunrise, displayName) {
        var now    = new Date();
        var nowMin = now.getHours() * 60 + now.getMinutes();
        var names  = showSunrise ? PRAYER_NAMES : PRAYER_NAMES.filter(function(n){ return n !== "Sunrise"; });

        var nextName = "Fajr", nextDiff = Infinity;
        names.forEach(function(n) {
            if (!timings[n]) return;
            var diff = toMin(timings[n]) - nowMin;
            if (diff > 0 && diff < nextDiff) { nextDiff = diff; nextName = n; }
        });

        if (nextLabel) {
            if (nextDiff !== Infinity) {
                var h = Math.floor(nextDiff/60), m = nextDiff % 60;
                nextLabel.textContent = h > 0 ? h+"h "+m+"m" : m+"m";
            } else {
                nextLabel.textContent = "";
            }
        }

        var isFriday = (new Date().getDay() === 5);

        PRAYER_NAMES.forEach(function(name) {
            var row    = document.getElementById("prayer-" + name);
            var timeEl = document.getElementById("prayer" + name + "Time");
            var nameEl = document.getElementById("prayer" + name + "Name");
            if (!row || !timeEl) return;
            if (name === "Sunrise") row.style.display = showSunrise ? "" : "none";
            // Friday: relabel Dhuhr as Jumu'ah
            if (nameEl) {
                if (name === "Dhuhr" && isFriday) nameEl.textContent = "Jumuʿah";
                else if (name === "Dhuhr")         nameEl.textContent = "Dhuhr";
            }
            var raw = timings[name];
            if (!raw) { timeEl.textContent = "--:--"; return; }
            timeEl.textContent = fmt(raw, use24);
            row.classList.remove("prayer-past","prayer-next","prayer-loading");
            var min = toMin(raw);
            if (name === nextName) {
                row.classList.add("prayer-next");
                row.style.background = getAccentColor();
            } else {
                row.style.background = "";
                if (min < nowMin) row.classList.add("prayer-past");
            }
        });

        if (locLabel) locLabel.textContent = displayName || "";
    }

    // ─── Loading state ────────────────────────────────────────────────────────
    function setLoading() {
        PRAYER_NAMES.forEach(function(n) {
            var row    = document.getElementById("prayer-" + n);
            var timeEl = document.getElementById("prayer" + n + "Time");
            if (row)    row.classList.add("prayer-loading");
            if (timeEl) timeEl.textContent = "--:--";
        });
        if (locLabel)  locLabel.textContent  = "Loading...";
        if (nextLabel) nextLabel.textContent  = "";
    }

    // ─── Load prayer times ────────────────────────────────────────────────────
    function load() {
        var locRaw = get(SK.location, "").trim();
        if (!locRaw) {
            if (locLabel) locLabel.textContent = "Set location in settings \u2197";
            return;
        }
        var method      = get(SK.method, "2");
        var madhab      = get(SK.madhab, "0");
        var latRule     = get(SK.latRule, "1");
        var showSunrise = getBool(SK.showSunrise, true);
        var use24       = getBool(SK.use24hr, false);

        // Cache hit
        try {
            var c = JSON.parse(localStorage.getItem(SK.cache) || "null");
            if (c && c.date === todayStr() && c.loc === locRaw
                && c.method === method && c.madhab === madhab && c.latRule === latRule) {
                render(c.timings, use24, showSunrise, c.displayName);
                return;
            }
        } catch(e) {}

        setLoading();

        geocode(locRaw)
            .then(function(geo) {
                return fetchTimings(geo.lat, geo.lon, method, madhab, latRule)
                    .then(function(timings) {
                        try {
                            localStorage.setItem(SK.cache, JSON.stringify({
                                date: todayStr(), loc: locRaw, method: method,
                                madhab: madhab, latRule: latRule,
                                timings: timings, displayName: geo.displayName
                            }));
                        } catch(e) {}
                        render(timings, use24, showSunrise, geo.displayName);
                    });
            })
            .catch(function(err) {
                console.warn("[PrayerTimes]", err.message);
                if (locLabel) locLabel.textContent = "Could not load — check location";
            });
    }

    // ─── Show / hide widget ───────────────────────────────────────────────────
    function applyVisibility(enabled) {
        if (!widget) return;
        widget.style.display = enabled ? "" : "none";
        if (enabled) load();
    }

    // ─── Init settings ────────────────────────────────────────────────────────
    function initSettings() {
        if (checkbox) {
            var enabled = getBool(SK.enabled, false);
            checkbox.checked = enabled;
            checkbox.addEventListener("change", function() {
                set(SK.enabled, checkbox.checked);
                applyVisibility(checkbox.checked);
            });
        }

        if (locInput)   locInput.value   = get(SK.location, "");
        if (methodSel)  methodSel.value  = get(SK.method, "2");
        if (madhabSel)  madhabSel.value  = get(SK.madhab, "0");
        if (sunriseChk) sunriseChk.checked = getBool(SK.showSunrise, true);
        if (use24Chk)   use24Chk.checked   = getBool(SK.use24hr, false);

        if (saveLocBtn) {
            saveLocBtn.addEventListener("click", function() {
                var v = locInput ? locInput.value.trim() : "";
                if (!v) return;
                set(SK.location, v);
                bust();
                if (getBool(SK.enabled, false)) load();
            });
        }
        if (locInput) {
            locInput.addEventListener("keydown", function(e) {
                if (e.key === "Enter" && saveLocBtn) saveLocBtn.click();
            });
        }

        if (saveMethodBtn) {
            saveMethodBtn.addEventListener("click", function() {
                if (methodSel) set(SK.method, methodSel.value);
                bust();
                if (getBool(SK.enabled, false)) load();
            });
        }

        if (saveMadhabBtn) {
            saveMadhabBtn.addEventListener("click", function() {
                if (madhabSel) set(SK.madhab, madhabSel.value);
                bust();
                if (getBool(SK.enabled, false)) load();
            });
        }

        if (latSel)     latSel.value    = get(SK.latRule, "1");
        if (saveLatBtn) {
            saveLatBtn.addEventListener("click", function() {
                if (latSel) set(SK.latRule, latSel.value);
                bust();
                if (getBool(SK.enabled, false)) load();
            });
        }

        if (sunriseChk) {
            sunriseChk.addEventListener("change", function() {
                set(SK.showSunrise, sunriseChk.checked);
                if (sunriseRow) sunriseRow.style.display = sunriseChk.checked ? "" : "none";
                try {
                    var c = JSON.parse(localStorage.getItem(SK.cache) || "null");
                    if (c) render(c.timings, getBool(SK.use24hr, false), sunriseChk.checked, c.displayName);
                } catch(e) {}
            });
        }

        if (use24Chk) {
            use24Chk.addEventListener("change", function() {
                set(SK.use24hr, use24Chk.checked);
                try {
                    var c = JSON.parse(localStorage.getItem(SK.cache) || "null");
                    if (c) render(c.timings, use24Chk.checked, getBool(SK.showSunrise, true), c.displayName);
                } catch(e) {}
            });
        }
    }

    // ─── Midnight refresh ─────────────────────────────────────────────────────
    function scheduleMidnight() {
        var now  = new Date();
        var next = new Date(now);
        next.setHours(24, 1, 0, 0);
        setTimeout(function() {
            bust();
            if (getBool(SK.enabled, false)) load();
            scheduleMidnight();
        }, next - now);
    }

    // ─── Boot ─────────────────────────────────────────────────────────────────
    // setTimeout(100ms) ensures we run AFTER MYNT's save-load-states.js has
    // finished setting up its own checkboxes, so we don't conflict with it.
    function init() {
        initSettings();
        applyVisibility(getBool(SK.enabled, false));
        scheduleMidnight();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function() { setTimeout(init, 150); });
    } else {
        setTimeout(init, 150);
    }

})();
