import { useState, useEffect } from "react";
import { COLORS } from "./CoachApp.jsx";

// "Add to home screen" prompts.
//  - Android / desktop Chrome & Edge: captures the browser's install prompt and shows a one-tap button.
//  - iPhone / iPad: there is no install API, so it shows the Safari steps (Share > Add to Home Screen).
// Hidden once the app is installed (standalone), or dismissed (comes back after 14 days).
const KEY = "installBannerDismissedAt";
const SNOOZE_MS = 14 * 86400000;

function isStandalone() {
  return (
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    window.navigator.standalone === true
  );
}
function isIOS() {
  const ua = window.navigator.userAgent || "";
  const iPadOS = ua.includes("Mac") && "ontouchend" in document;
  return /iPhone|iPad|iPod/.test(ua) || iPadOS;
}
function isIOSSafari() {
  const ua = window.navigator.userAgent || "";
  return isIOS() && /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA/.test(ua);
}
function snoozed() {
  try {
    const t = Number(localStorage.getItem(KEY) || 0);
    return t && Date.now() - t < SNOOZE_MS;
  } catch (e) {
    return false;
  }
}

export default function InstallBanner() {
  const [promptEvent, setPromptEvent] = useState(null);
  const [hidden, setHidden] = useState(() => isStandalone() || snoozed());
  const [showSteps, setShowSteps] = useState(false);

  useEffect(() => {
    function onPrompt(e) {
      e.preventDefault();
      setPromptEvent(e);
    }
    function onInstalled() {
      setHidden(true);
      setPromptEvent(null);
    }
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const ios = isIOS();
  if (hidden || (!promptEvent && !ios)) return null;

  function dismiss() {
    try {
      localStorage.setItem(KEY, String(Date.now()));
    } catch (e) {
      // ignore
    }
    setHidden(true);
  }
  async function install() {
    if (!promptEvent) return;
    promptEvent.prompt();
    try {
      await promptEvent.userChoice;
    } catch (e) {
      // ignore
    }
    setPromptEvent(null);
    dismiss();
  }

  const mono = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
  return (
    <div
      style={{
        position: "fixed",
        left: 12,
        right: 12,
        bottom: "calc(12px + env(safe-area-inset-bottom))",
        zIndex: 1000,
        maxWidth: 460,
        margin: "0 auto",
        background: COLORS.turf,
        border: `1px solid ${COLORS.fairway}`,
        borderRadius: 14,
        padding: "12px 14px",
        color: COLORS.cream,
        fontFamily: mono,
        boxShadow: "0 8px 24px rgba(0,0,0,0.45)",
      }}
      role="dialog"
      aria-label="Install The Practice App Coach"
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ flex: 1, fontSize: 13, lineHeight: 1.4 }}>
          <strong style={{ fontSize: 14 }}>Add The Practice App Coach to your home screen</strong>
          <div style={{ color: COLORS.creamDim, marginTop: 2 }}>Opens full screen like a normal app, and works offline.</div>
        </div>
        <button
          onClick={dismiss}
          aria-label="Dismiss"
          style={{ background: "transparent", border: "none", color: COLORS.creamDim, fontSize: 20, cursor: "pointer", padding: 4 }}
        >
          ×
        </button>
      </div>
      {promptEvent ? (
        <button onClick={install} style={btn}>INSTALL</button>
      ) : (
        <>
          <button onClick={() => setShowSteps((s) => !s)} style={btn}>{showSteps ? "HIDE STEPS" : "HOW TO INSTALL"}</button>
          {showSteps && (
            <ol style={{ margin: "10px 0 0", paddingLeft: 20, fontSize: 13, lineHeight: 1.6 }}>
              {!isIOSSafari() && <li><strong>Open this page in Safari</strong> (installing only works from Safari on iPhone and iPad).</li>}
              <li>Tap the <strong>Share</strong> button (the square with an arrow pointing up).</li>
              <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
              <li>Tap <strong>Add</strong>. The app now sits on your home screen.</li>
            </ol>
          )}
        </>
      )}
    </div>
  );
}
const btn = {
  width: "100%",
  marginTop: 10,
  padding: "10px 0",
  borderRadius: 10,
  border: "none",
  background: COLORS.fairway,
  color: COLORS.cream,
  fontFamily: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  fontSize: 14,
  letterSpacing: 1,
  cursor: "pointer",
};
