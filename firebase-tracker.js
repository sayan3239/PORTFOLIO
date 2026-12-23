// ==========================================================================
// Firebase Analytics + Firestore Visitor History & Contact Logger
// Project: sayan-portfolio-22989
// ==========================================================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAnalytics, logEvent, isSupported } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-analytics.js";
import {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCDlQgafT2pSGlY56MHdPxifsRrOZzu9CU",
  authDomain: "sayan-portfolio-22989.firebaseapp.com",
  projectId: "sayan-portfolio-22989",
  storageBucket: "sayan-portfolio-22989.firebasestorage.app",
  messagingSenderId: "182444665050",
  appId: "1:182444665050:web:9a9aa44176ffd657775de3",
  measurementId: "G-F2TCV3B0E0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Initialize Analytics safely (skips gracefully if blocked by ad-blocker/browser)
let analytics = null;
isSupported()
  .then((ok) => {
    if (ok) {
      analytics = getAnalytics(app);
      logEvent(analytics, "page_view", {
        page_title: document.title,
        page_location: window.location.href,
        page_path: window.location.pathname
      });
    }
  })
  .catch(() => {});

// ---- Anonymous persistent visitor ID & visit count ----
const VISITOR_ID_KEY = "sp_fb_visitor_id";
const VISIT_COUNT_KEY = "sp_fb_visit_count";

function getVisitorIdentity() {
  let visitorId = null;
  let prevCount = 0;

  try {
    visitorId = localStorage.getItem(VISITOR_ID_KEY);
    prevCount = parseInt(localStorage.getItem(VISIT_COUNT_KEY) || "0", 10) || 0;
  } catch (_) {}

  const isReturning = Boolean(visitorId);
  if (!visitorId) {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      visitorId = window.crypto.randomUUID();
    } else {
      visitorId = `v_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }
  }

  const visitNumber = prevCount + 1;
  try {
    localStorage.setItem(VISITOR_ID_KEY, visitorId);
    localStorage.setItem(VISIT_COUNT_KEY, String(visitNumber));
  } catch (_) {}

  return { visitorId, isReturning, visitNumber };
}

// ---- Device / OS / Browser detection ----
function getDeviceInfo() {
  const ua = navigator.userAgent || "";

  let deviceType = "Desktop";
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) {
    deviceType = "Tablet";
  } else if (/Mobi|iPhone|iPod|Android|webOS|BlackBerry|IEMobile|Opera Mini/i.test(ua)) {
    deviceType = "Mobile";
  }

  let os = "Other";
  if (/Android/i.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/i.test(ua)) os = "iOS";
  else if (/Windows/i.test(ua)) os = "Windows";
  else if (/Mac OS X|Macintosh/i.test(ua)) os = "macOS";
  else if (/Linux/i.test(ua)) os = "Linux";

  let browser = "Other";
  if (/Edg\//i.test(ua)) browser = "Edge";
  else if (/OPR\/|Opera/i.test(ua)) browser = "Opera";
  else if (/Chrome\//i.test(ua) && !/Edg\//i.test(ua)) browser = "Chrome";
  else if (/Firefox\//i.test(ua)) browser = "Firefox";
  else if (/Safari\//i.test(ua) && !/Chrome\//i.test(ua)) browser = "Safari";

  return { deviceType, os, browser };
}

function getReadableTimestamp() {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
      timeZoneName: "short"
    }).format(new Date());
  } catch (_) {
    return new Date().toISOString();
  }
}

// ---- Approximate city / region / country (non-blocking, no raw IP stored) ----
async function fetchApproxLocation() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);
  try {
    const res = await fetch("https://ipwho.is/", { signal: controller.signal, cache: "no-store" });
    if (!res.ok) throw new Error("geo failed");
    const data = await res.json();
    if (data && data.success !== false) {
      return {
        city: data.city || "Unknown",
        region: data.region || "Unknown",
        country: data.country || "Unknown"
      };
    }
  } catch (_) {
    // Blocked by ad-blocker or offline; fail silently
  } finally {
    clearTimeout(timer);
  }
  return { city: "Unknown", region: "Unknown", country: "Unknown" };
}

// ---- Log page visit into Firestore `visitors` collection ----
let visitLogged = false;
let currentVisitorIdentity = null;

async function logVisitorEntry() {
  if (visitLogged) return;
  visitLogged = true;

  const identity = getVisitorIdentity();
  currentVisitorIdentity = identity;
  const device = getDeviceInfo();
  const location = await fetchApproxLocation();

  const isLocalhost =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.protocol === "file:";

  const payload = {
    visitedAt: serverTimestamp(),
    visitedAtLocal: getReadableTimestamp(),
    visitorId: identity.visitorId,
    isReturning: identity.isReturning,
    visitNumber: identity.visitNumber,
    deviceType: device.deviceType,
    os: device.os,
    browser: device.browser,
    screen: `${window.screen?.width || 0}x${window.screen?.height || 0}`,
    viewport: `${window.innerWidth || 0}x${window.innerHeight || 0}`,
    language: navigator.language || "Unknown",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "Unknown",
    referrer: document.referrer || "Direct",
    pagePath: window.location.pathname || "/",
    pageHost: window.location.hostname || "local",
    isLocalhost,
    city: location.city,
    region: location.region,
    country: location.country
  };

  try {
    await addDoc(collection(db, "visitors"), payload);
  } catch (err) {
    // Fails silently for visitors if Firestore Database isn't created or rules block writes
    console.warn("[Firebase Tracker] Could not save visitor log:", err?.code || err?.message || err);
  }
}

// ---- Save Contact Form submissions into Firestore `messages` collection ----
function attachContactFormLogger() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", () => {
    const name = (document.getElementById("user-name")?.value || "").trim();
    const email = (document.getElementById("user-email")?.value || "").trim();
    const message = (document.getElementById("user-message")?.value || "").trim();

    if (!name || !email || !message) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;

    const device = getDeviceInfo();
    const identity = currentVisitorIdentity || { visitorId: "unknown" };

    addDoc(collection(db, "messages"), {
      submittedAt: serverTimestamp(),
      submittedAtLocal: getReadableTimestamp(),
      name,
      email,
      message,
      visitorId: identity.visitorId,
      deviceType: device.deviceType,
      browser: device.browser,
      os: device.os,
      referrer: document.referrer || "Direct"
    }).catch((err) => {
      console.warn("[Firebase Tracker] Could not save contact message:", err?.code || err?.message || err);
    });

    if (analytics) {
      try {
        logEvent(analytics, "contact_form_submit", { has_email: Boolean(email) });
      } catch (_) {}
    }
  });
}

// Boot once DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    logVisitorEntry();
    attachContactFormLogger();
  });
} else {
  logVisitorEntry();
  attachContactFormLogger();
}
