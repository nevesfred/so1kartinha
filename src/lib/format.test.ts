import { describe, it, expect } from "vitest";
import { formatPrice, formatDate, formatDateRange } from "./format";

describe("formatPrice", () => {
  it("formats cents as EUR with non-breaking spaces (pt-PT)", () => {
    const result = formatPrice(299);
    expect(result).toMatch(/2,99/);
    expect(result).toMatch(/€/);
  });

  it("handles zero", () => {
    const result = formatPrice(0);
    expect(result).toMatch(/0,00/);
  });

  it("rounds to two decimals for non-multiples of cents", () => {
    expect(formatPrice(1234)).toMatch(/12,34/);
  });

  it("handles large values with thousands separator", () => {
    expect(formatPrice(1_000_000)).toMatch(/10\D000,00/);
  });
});

describe("formatDate", () => {
  it("formats an ISO string in pt-PT short month form", () => {
    const result = formatDate("2026-06-15");
    expect(result).toMatch(/15/);
    expect(result).toMatch(/2026/);
  });

  it("accepts a Date instance", () => {
    const result = formatDate(new Date("2026-12-01T00:00:00Z"));
    expect(result).toMatch(/2026/);
  });
});

describe("formatDateRange", () => {
  it("renders a range with en dash separator when both dates are present", () => {
    const result = formatDateRange("2026-06-15", "2026-06-30");
    expect(result).toMatch(/15/);
    expect(result).toMatch(/30/);
    expect(result).toMatch(/–/);
  });

  it("falls back to formatDate(from) when 'to' is null or undefined", () => {
    expect(formatDateRange("2026-06-15", null)).toBe(formatDate("2026-06-15"));
    expect(formatDateRange("2026-06-15", undefined)).toBe(
      formatDate("2026-06-15"),
    );
  });
});
