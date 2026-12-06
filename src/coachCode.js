// A short code for each coach, worked out from their account id, so nothing new is stored.
// KEEP IDENTICAL in the player app and the coach app: if they differ, codes stop matching.
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I/L

export function coachCode(coachId) {
  let h = 2166136261;
  for (let i = 0; i < coachId.length; i++) h = Math.imul(h ^ coachId.charCodeAt(i), 16777619) >>> 0;
  let out = "";
  for (let i = 0; i < 6; i++) {
    out += ALPHABET[h % ALPHABET.length];
    h = Math.floor(h / ALPHABET.length);
  }
  return `PA-${out}`;
}

// "pa abc-def", "PAABCDEF" and "PA-ABCDEF" all mean the same code.
export const normaliseCode = (text) => String(text || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
