import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { siWhatsapp, siFacebook } from "simple-icons";
import { coachCode } from "./coachCode.js";

// Refer a player: share a QR card + joining instructions with clients.
// The wording mirrors the player paywall (Paywall.jsx) and coach-referral-terms.html.
// If prices, the trial length or the paywall labels change, change them here too.
const APP_URL = "https://app.thepracticeapp.co.uk";
const APP_HOST = "app.thepracticeapp.co.uk";
const TERMS_URL = "https://thepracticeapp.co.uk/coach-referral-terms.html";

const C = { bg: "#1C1C1A", card: "#262624", green: "#3FA377", cream: "#F2F0EB", dim: "#9a9a94", sand: "#D9AA4C", line: "#3a3a37" };
const SYS = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

const joinLink = (code) => `${APP_URL}/?coach=${code}`;

function steps(name, code) {
  return [
    ["Scan the QR code and create your account", "Or go to " + APP_HOST],
    ["Check " + name + " is your coach", "Filled in on the free trial screen if you scanned. If not, type " + code + " under “Practise with a coach?” and tap the name"],
    ["Choose Yearly", "Check it shows £34.99 and “Coach rate applied”"],
    ["Start your 30-day free trial", "A card is needed. Nothing to pay for 30 days"],
  ];
}

export function emailText({ name, code }) {
  const subject = `${name} has invited you to The Practice App (coach rate inside)`;
  const body = `Hi,

I'd like you to try The Practice App between our lessons. It gives your practice a score: range, tee shots, short game and putting, with strokes gained so we can both see what to work on.

As my player you get the yearly plan for £34.99 instead of £39.99, after a 30-day free trial.

HOW TO GET THE COACH RATE
1. Open ${joinLink(code)} (or scan the QR code on the attached card) and create your account.
2. On the free trial screen, check my name shows under "Practise with a coach?". If it doesn't, type my code ${code} and tap my name.
3. Choose Yearly. Check it shows £34.99 and "Coach rate applied".
4. Start your free trial. You'll need a card, but you pay nothing for 30 days.

MY COACH CODE: ${code}

PLEASE NOTE
- Add me BEFORE you start the trial.
- The coach rate is on the yearly plan only. Monthly is £3.99.
- It renews automatically until you cancel. Cancel before the trial ends and you pay nothing.
- I'll get your request to connect, and once I approve it I can see your practice stats.
- I may receive a referral fee from The Practice App if you subscribe.

TIP: add it to your home screen. iPhone: Share, then Add to Home Screen. Android: tap Install.

See you at the next lesson,
${name}`;
  return { subject, body };
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrap(ctx, text, x, y, maxW, lh) {
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > maxW && line) {
      ctx.fillText(line, x, y);
      y += lh;
      line = word;
    } else line = next;
  }
  ctx.fillText(line, x, y);
  return y + lh;
}

function fit(ctx, text, weight, size, maxW) {
  do { ctx.font = `${weight} ${size}px ${SYS}`; size -= 2; } while (ctx.measureText(text).width > maxW && size > 20);
}

function box(ctx, x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}

// The 1080x1920 image the coach sends (portrait: fills a phone screen in WhatsApp).
async function drawCard(name, code, logoSrc) {
  const W = 1080, H = 1920, P = 72;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = C.bg; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = C.green; ctx.fillRect(0, 0, W, 14);
  ctx.textBaseline = "alphabetic";

  const logo = await loadImage(logoSrc);
  if (logo) ctx.drawImage(logo, P, 62, 80, 80);
  ctx.fillStyle = C.cream; ctx.font = `700 44px ${SYS}`;
  ctx.fillText("THE PRACTICE APP", P + 100, 117);

  ctx.fillStyle = C.sand;
  fit(ctx, `${name.toUpperCase()} INVITES YOU`, 700, 34, W - 2 * P);
  ctx.fillText(`${name.toUpperCase()} INVITES YOU`, P, 222);
  ctx.fillStyle = C.cream; ctx.font = `800 82px ${SYS}`;
  ctx.fillText("Practise with a score.", P, 315);
  ctx.fillStyle = C.dim; ctx.font = `400 32px ${SYS}`;
  wrap(ctx, "Range, tee, short game and putting, with strokes gained your coach can see.", P, 372, W - 2 * P, 44);

  // price
  box(ctx, P, 458, W - 2 * P, 172, 24, "#23332b", C.green);
  ctx.fillStyle = C.green; ctx.font = `700 28px ${SYS}`;
  ctx.fillText("YOUR COACH RATE", P + 36, 508);
  ctx.fillStyle = C.cream; ctx.font = `800 82px ${SYS}`;
  ctx.fillText("£34.99", P + 36, 595);
  const pw = ctx.measureText("£34.99").width;
  ctx.font = `500 32px ${SYS}`; ctx.fillText("a year", P + 52 + pw, 595);
  ctx.textAlign = "right";
  ctx.fillStyle = C.dim; ctx.fillText("normally £39.99", W - P - 36, 543);
  ctx.fillStyle = C.sand; ctx.font = `700 34px ${SYS}`; ctx.fillText("30 days free", W - P - 36, 593);
  ctx.textAlign = "left";

  // QR
  const qr = await loadImage(await QRCode.toDataURL(joinLink(code), { width: 380, margin: 2, errorCorrectionLevel: "M", color: { dark: "#1C1C1A", light: "#FFFFFF" } }));
  box(ctx, (W - 400) / 2, 658, 400, 400, 28, "#FFFFFF");
  ctx.drawImage(qr, (W - 380) / 2, 668, 380, 380);
  ctx.textAlign = "center";
  ctx.fillStyle = C.cream; ctx.font = `600 34px ${SYS}`;
  ctx.fillText(`Scan with your camera  ·  ${APP_HOST}`, W / 2, 1106);
  ctx.fillStyle = C.sand; ctx.font = `800 42px ${SYS}`;
  ctx.fillText(`Coach code: ${code}`, W / 2, 1162);
  ctx.textAlign = "left";

  // steps
  ctx.fillStyle = C.green; ctx.font = `700 30px ${SYS}`;
  ctx.fillText("HOW TO GET THE COACH RATE", P, 1230);
  let y = 1292;
  steps(name, code).forEach(([title, sub], i) => {
    ctx.beginPath(); ctx.arc(P + 28, y - 11, 28, 0, Math.PI * 2); ctx.fillStyle = C.green; ctx.fill();
    ctx.fillStyle = C.bg; ctx.font = `800 30px ${SYS}`; ctx.textAlign = "center"; ctx.fillText(String(i + 1), P + 28, y); ctx.textAlign = "left";
    ctx.fillStyle = C.cream;
    fit(ctx, title, 700, 36, W - 2 * P - 84);
    ctx.fillText(title, P + 84, y);
    ctx.fillStyle = C.dim; ctx.font = `400 28px ${SYS}`;
    const end = wrap(ctx, sub, P + 84, y + 42, W - 2 * P - 84, 36);
    y = end + 28;
  });

  ctx.fillStyle = C.sand; ctx.font = `700 29px ${SYS}`;
  ctx.fillText("Add your coach before you start the trial.", P, 1772);
  ctx.fillStyle = C.dim; ctx.font = `400 23px ${SYS}`;
  wrap(ctx, `Coach rate is on the yearly plan only (monthly £3.99). Renews automatically until cancelled; cancel before the trial ends and pay nothing. ${name} may receive a referral fee.`, P, 1818, W - 2 * P, 32);

  return cv.toDataURL("image/png");
}

async function dataUrlToFile(url, filename) {
  const bytes = atob(url.split(",")[1]);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
  return new File([arr], filename, { type: "image/png" });
}

const btn = (primary) => ({
  width: "100%", marginTop: 10, padding: "13px 0", borderRadius: 12, cursor: "pointer",
  border: primary ? "none" : `1px solid ${C.green}`, background: primary ? C.green : "transparent",
  color: primary ? C.cream : C.green, fontFamily: SYS, fontSize: 16, letterSpacing: 1,
});
const panel = { background: C.card, border: `1px solid ${C.dim}33`, borderRadius: 14, padding: "14px 16px", marginTop: 12 };
const label = { fontSize: 11, letterSpacing: 1.5, color: C.dim, fontFamily: SYS };
const body = { fontSize: 13, color: C.cream, fontFamily: SYS, lineHeight: 1.5 };

function BrandIcon({ icon }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d={icon.path} /></svg>;
}
function LineIcon({ d }) {
  return <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}
function Channel({ name, colour, href, onClick, children, small }) {
  const size = small ? 42 : 46;
  const style = { display: "flex", flexDirection: "column", alignItems: "center", gap: 6, background: "none", border: "none", padding: 0, cursor: "pointer", color: C.cream, fontFamily: SYS, fontSize: 12, textDecoration: "none" };
  const inner = (
    <>
      <span style={{ width: size, height: size, borderRadius: "50%", background: colour, display: "flex", alignItems: "center", justifyContent: "center" }}>{children}</span>
      {name}
    </>
  );
  return href
    ? <a href={href} target={href.startsWith("sms:") ? undefined : "_blank"} rel="noreferrer" onClick={onClick} style={style}>{inner}</a>
    : <button type="button" onClick={onClick} style={style}>{inner}</button>;
}

export default function ReferScreen({ coachId, profile, logoSrc }) {
  const name = (profile && profile.name) || "your coach";
  const code = coachCode(coachId);
  const [card, setCard] = useState(null);
  const [view, setView] = useState("main"); // main | email | qr
  const [bigQr, setBigQr] = useState(null);
  const [note, setNote] = useState("");
  const draft = emailText({ name, code });
  const [subject, setSubject] = useState(draft.subject);
  const [message, setMessage] = useState(draft.body);

  useEffect(() => {
    let live = true;
    drawCard(name, code, logoSrc).then((u) => live && setCard(u));
    QRCode.toDataURL(joinLink(code), { width: 800, margin: 2 }).then((u) => live && setBigQr(u));
    return () => { live = false; };
  }, [name, code, logoSrc]);

  const go = (v) => { setNote(""); setView(v); window.scrollTo(0, 0); };

  async function share(withText) {
    setNote("");
    try {
      const file = await dataUrlToFile(card, "Practice App invite.png");
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share(withText ? { files: [file], title: subject, text: message } : { files: [file] });
        return;
      }
      setNote("Sharing isn’t available here. Save the image, then attach it yourself.");
    } catch (e) {
      if (e && e.name !== "AbortError") setNote("Sharing was blocked here. Save the image, then attach it yourself.");
    }
  }
  function save() {
    const a = document.createElement("a");
    a.href = card; a.download = "Practice App invite.png";
    document.body.appendChild(a); a.click(); a.remove();
    setNote("If nothing downloaded, press and hold the image to save it.");
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); setNote("Copied ✓"); }
    catch { setNote("Couldn’t copy here. Press and hold the text to select it."); }
  }
  const short = `Join me on The Practice App and get the yearly plan for £34.99 (normally £39.99): ${joinLink(code)}\nMy coach code is ${code}. Add me before you start the free trial. I may receive a referral fee.`;
  // Facebook does not let a website pre-fill the post text, so copy it for the coach to paste.
  const facebook = () => {
    navigator.clipboard?.writeText(short).then(
      () => setNote("Message copied. Paste it into your Facebook post."),
      () => setNote("Use “Copy short message”, then paste it into your post.")
    );
  };
  const noteEl = note && <div role="status" style={{ ...body, color: C.sand, marginTop: 10, textAlign: "center" }}>{note}</div>;

  if (view === "qr") {
    return (
      <div style={{ textAlign: "center", fontFamily: SYS }}>
        <div style={{ fontSize: 22, color: C.cream, marginBottom: 12 }}>SCAN TO JOIN</div>
        {bigQr && <img src={bigQr} alt={`QR code for ${APP_HOST}`} style={{ width: "100%", borderRadius: 16 }} />}
        <div style={{ ...body, marginTop: 14, fontSize: 16 }}>Check <strong>{name}</strong> shows as your coach (code <strong>{code}</strong>), then choose <strong>Yearly</strong> for £34.99.</div>
        <button style={btn(false)} onClick={() => go("main")}>DONE</button>
      </div>
    );
  }

  if (view === "email") {
    const field = { width: "100%", background: C.bg, border: `1px solid ${C.dim}55`, borderRadius: 8, color: C.cream, fontFamily: SYS, fontSize: 14, padding: "10px 12px", marginTop: 6 };
    return (
      <div style={{ fontFamily: SYS }}>
        <div style={{ ...label, textTransform: "uppercase" }}>REFER A PLAYER</div>
        <div style={{ fontSize: 24, color: C.cream, letterSpacing: 1, lineHeight: 1.1, marginTop: 2, textTransform: "uppercase" }}>EMAIL INVITE</div>
        <div style={{ ...body, color: C.dim, marginTop: 4 }}>Ready to send. Edit anything you like.</div>
        <div style={panel}>
          <div style={label}>SUBJECT</div>
          <textarea aria-label="Subject" rows={2} value={subject} onChange={(e) => setSubject(e.target.value)} style={field} />
          <div style={{ ...label, marginTop: 12 }}>MESSAGE</div>
          <textarea aria-label="Message" rows={18} value={message} onChange={(e) => setMessage(e.target.value)} style={{ ...field, lineHeight: 1.5 }} />
          <div style={{ ...label, marginTop: 12 }}>ATTACHMENT</div>
          {card && <img src={card} alt="Invite card" style={{ width: 90, borderRadius: 6, marginTop: 6, border: `1px solid ${C.dim}55` }} />}
        </div>
        <button style={btn(true)} onClick={() => share(true)} disabled={!card}>SEND WITH IMAGE</button>
        <a href={`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`} style={{ ...btn(false), display: "block", textAlign: "center", textDecoration: "none", boxSizing: "border-box" }}>OPEN IN MAIL (TEXT ONLY)</a>
        <button style={btn(false)} onClick={() => copy(`Subject: ${subject}\n\n${message}`)}>COPY EMAIL</button>
        {noteEl}
        <button style={{ ...btn(false), borderColor: `${C.dim}55`, color: C.dim }} onClick={() => go("main")}>BACK TO REFER</button>
      </div>
    );
  }

  return (
    <div style={{ fontFamily: SYS }}>
      <div style={{ ...label, textTransform: "uppercase" }}>REFERRALS</div>
      <div style={{ fontSize: 24, color: C.cream, letterSpacing: 1, lineHeight: 1.1, marginTop: 2, textTransform: "uppercase" }}>REFER A PLAYER</div>
      <div style={{ ...body, color: C.dim, marginTop: 4 }}>Your players save £5 a year. You earn £5 per qualifying player.</div>

      <div style={{ ...panel, textAlign: "center" }}>
        <button type="button" onClick={() => go("qr")} aria-label="Enlarge QR code" style={{ background: "#fff", border: "none", borderRadius: 12, padding: 4, width: 168, height: 168, cursor: "pointer" }}>
          {bigQr && <img src={bigQr} alt={`QR code to join with coach code ${code}`} style={{ width: "100%", display: "block" }} />}
        </button>
        <div style={{ ...label, marginTop: 8 }}>YOUR COACH CODE</div>
        <div style={{ fontSize: 22, letterSpacing: 2, color: C.sand, fontWeight: 700, marginTop: 2, userSelect: "all" }}>{code}</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 34, marginTop: 12 }}>
          <Channel small name="Save" colour={C.line} onClick={save}><LineIcon d="M12 4v11 M7 11l5 5 5-5 M5 20h14" /></Channel>
          <Channel small name="Share" colour={C.line} onClick={() => share(false)}><LineIcon d="M12 15V3 M8 7l4-4 4 4 M8 10H6v11h12V10h-2" /></Channel>
          <Channel small name="Copy" colour={C.line} onClick={() => copy(short)}><LineIcon d="M9 9h11v11H9z M5 15H4V4h11v1" /></Channel>
        </div>
        {noteEl}
      </div>

      <div style={{ ...label, marginTop: 18 }}>SEND YOUR INVITE</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8, marginTop: 8 }}>
        <Channel name="WhatsApp" colour="#25D366" href={`https://wa.me/?text=${encodeURIComponent(short)}`}><BrandIcon icon={siWhatsapp} /></Channel>
        <Channel name="Email" colour={C.green} onClick={() => go("email")}><LineIcon d="M3 6h18v12H3z M3 7l9 7 9-7" /></Channel>
        <Channel name="Facebook" colour="#0866FF" onClick={facebook} href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(joinLink(code))}`}><BrandIcon icon={siFacebook} /></Channel>
        <Channel name="Text" colour="#5b5b57" href={`sms:?&body=${encodeURIComponent(short)}`}><LineIcon d="M4 5h16v11H10l-5 4v-4H4z" /></Channel>
      </div>
      <div style={panel}>
        <div style={label}>WHAT YOUR PLAYER MUST DO</div>
        {steps(name, code).map(([t, s], i) => (
          <div key={t} style={{ display: "flex", gap: 10, marginTop: 12 }}>
            <div style={{ width: 22, height: 22, borderRadius: "50%", background: C.green, color: C.bg, fontWeight: 700, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{i + 1}</div>
            <div style={body}>{t}<div style={{ color: C.dim, fontSize: 12 }}>{s}</div></div>
          </div>
        ))}
        <div style={{ ...body, color: C.sand, marginTop: 12 }}>They must pick you before starting the trial. Adding you later doesn’t count as a referral.</div>
      </div>

      <div style={panel}>
        <div style={label}>WHEN YOU GET PAID</div>
        <div style={{ ...body, marginTop: 6 }}>
          Yearly player: 14 days after their first payment.<br />
          Monthly player: after their 6th payment (no discount for them).<br />
          <a href={TERMS_URL} target="_blank" rel="noreferrer" style={{ color: C.green }}>Referral terms</a>
        </div>
      </div>

      <div style={{ ...label, marginTop: 18 }}>THE IMAGE YOUR PLAYER RECEIVES</div>
      {card ? <img src={card} alt={`Invite card from ${name} with QR code and joining steps`} style={{ width: "100%", borderRadius: 12, marginTop: 8, border: `1px solid ${C.dim}44` }} /> : <div style={body}>Preparing…</div>}
    </div>
  );
}
