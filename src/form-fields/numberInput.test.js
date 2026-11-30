import { describe, expect, it } from "vitest";
import {
  normalizeInputElement,
  normalizeNumberInput,
  numberToText,
  parseNumberInput,
  valueToNumber,
} from "./numberInput.js";

describe("normalizeNumberInput", () => {
  it("turns Arabic-Indic digits into 0-9", () => {
    expect(normalizeNumberInput("٠١٢٣٤٥٦٧٨٩")).toBe("0123456789");
  });

  it("turns Persian digits into 0-9", () => {
    expect(normalizeNumberInput("۰۱۲۳۴۵۶۷۸۹")).toBe("0123456789");
  });

  it("reads the Arabic decimal separator as a point", () => {
    expect(normalizeNumberInput("١٢٫٥")).toBe("12.5");
  });

  it("drops thousands separators, spaces and letters", () => {
    expect(normalizeNumberInput("1٬234٫5")).toBe("1234.5");
    expect(normalizeNumberInput("1,234.5")).toBe("1234.5");
    expect(normalizeNumberInput("١،٢٣٤")).toBe("1234");
    expect(normalizeNumberInput(" 12 ab")).toBe("12");
  });

  it("keeps one point and a leading minus only", () => {
    expect(normalizeNumberInput("12.3.4")).toBe("12.34");
    expect(normalizeNumberInput("-5")).toBe("-5");
    expect(normalizeNumberInput("5-")).toBe("5");
  });

  it("leaves plain input alone", () => {
    expect(normalizeNumberInput("12.50")).toBe("12.50");
    expect(normalizeNumberInput("")).toBe("");
    expect(normalizeNumberInput(null)).toBe("");
  });
});

describe("parseNumberInput", () => {
  it("is null while there is no number yet", () => {
    for (const text of ["", "-", ".", "-."]) expect(parseNumberInput(text)).toBeNull();
  });

  it("reads half-typed and plain values", () => {
    expect(parseNumberInput("12.")).toBe(12);
    expect(parseNumberInput(".5")).toBe(0.5);
    expect(parseNumberInput("-3.25")).toBe(-3.25);
  });
});

describe("numberToText and valueToNumber", () => {
  it("shows nothing for an empty value", () => {
    expect(numberToText(null)).toBe("");
    expect(numberToText(undefined)).toBe("");
    expect(numberToText(0)).toBe("0");
    expect(numberToText(12.5)).toBe("12.5");
  });

  it("writes very small and very large numbers in plain digits, not exponent form", () => {
    expect(numberToText(1e-7)).toBe("0.0000001");
    expect(numberToText(2.5e-8)).toBe("0.000000025");
    expect(numberToText("2.5e-8")).toBe("0.000000025");
    expect(numberToText(1e21)).toBe("1000000000000000000000");
  });

  it("reads a numeric string as a number", () => {
    expect(valueToNumber("12")).toBe(12);
    expect(valueToNumber("")).toBeNull();
    expect(valueToNumber("abc")).toBeNull();
  });
});

describe("normalizeInputElement", () => {
  it("rewrites the field's text and keeps the caret after the same digits", () => {
    const el = document.createElement("input");
    el.type = "text";
    document.body.appendChild(el);
    el.value = "١٢x٣";
    el.setSelectionRange(3, 3); // after "١٢x"
    expect(normalizeInputElement(el)).toBe("123");
    expect(el.value).toBe("123");
    expect(el.selectionStart).toBe(2); // the "x" is gone
    el.remove();
  });
});
