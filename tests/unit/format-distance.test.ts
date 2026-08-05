import { describe, expect, it } from "vitest";
import { formatDistance } from "../../lib/geo/distance";

describe("formatDistance", () => {
  it("formats nearby distances in meters", () => {
    expect(formatDistance(0.42)).toBe("420 m");
  });

  it("formats longer distances in kilometers", () => {
    expect(formatDistance(2.345)).toBe("2.3 km");
  });
});
