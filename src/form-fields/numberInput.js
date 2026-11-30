// Shared by WidgetFloat and WidgetInt. They are text inputs, not
// type="number": a number input only accepts 0-9, so digits typed on an
// Arabic keyboard (٠-٩) were rejected and the field saved nothing.

const ARABIC_ZERO = 0x0660; // ٠ … ٩ (Arabic-Indic)
const PERSIAN_ZERO = 0x06f0; // ۰ … ۹ (Extended Arabic-Indic, Persian/Urdu)
const ARABIC_DECIMAL = "٫"; // ٫

// The typed text as plain ASCII: Arabic-Indic and Persian digits become 0-9,
// the Arabic decimal separator becomes ".", and everything else is dropped:
// thousands separators (",", "٬", "،"), spaces and letters. A "-" is kept
// only at the start and a "." only once.
export function normalizeNumberInput(value) {
  let out = "";
  let seenDot = false;
  for (const ch of String(value ?? "")) {
    const code = ch.codePointAt(0);
    let c = ch;
    if (code >= ARABIC_ZERO && code <= ARABIC_ZERO + 9) c = String(code - ARABIC_ZERO);
    else if (code >= PERSIAN_ZERO && code <= PERSIAN_ZERO + 9) c = String(code - PERSIAN_ZERO);
    else if (ch === ARABIC_DECIMAL) c = ".";

    if (c >= "0" && c <= "9") out += c;
    else if (c === "." && !seenDot) {
      out += c;
      seenDot = true;
    } else if (c === "-" && out === "") out += c;
  }
  return out;
}

// The number the normalized text stands for, or null while there is none
// yet ("", "-", "."). "12." reads as 12, so a value half-way through typing
// is still saved.
export function parseNumberInput(text) {
  if (text === "" || text === "-" || text === "." || text === "-.") return null;
  const value = Number(text);
  return Number.isNaN(value) ? null : value;
}

// The text an input shows for a value coming from outside. A very small or
// large number is written out in plain digits (1e-7 → "0.0000001"): String()
// would give exponent form, and the next keystroke would drop the "e" and
// garble the value.
export function numberToText(value) {
  if (value === null || value === undefined || value === "") return "";
  const text = String(value);
  if (!/e/i.test(text)) return text;
  const number = Number(value);
  return Number.isFinite(number)
    ? number.toLocaleString("en-US", { useGrouping: false, maximumFractionDigits: 20 })
    : "";
}

// A value coming from outside as a number (or null), so it can be compared
// with what the typed text means — a parent may hold "12" or 12.
export function valueToNumber(value) {
  if (value === null || value === undefined || value === "") return null;
  const number = Number(value);
  return Number.isNaN(number) ? null : number;
}

// Rewrite the input's own text to its normalized form, keeping the caret
// where it was relative to the characters that stay. Returns that text.
export function normalizeInputElement(el) {
  const raw = el.value;
  const normalized = normalizeNumberInput(raw);
  if (normalized !== raw) {
    let caret = null;
    try {
      caret = el.selectionStart;
    } catch {
      caret = null;
    }
    el.value = normalized;
    if (caret !== null) {
      const pos = normalizeNumberInput(raw.slice(0, caret)).length;
      try {
        el.setSelectionRange(pos, pos);
      } catch {
        // Some input types don't expose a selection; the text is still right.
      }
    }
  }
  return normalized;
}
