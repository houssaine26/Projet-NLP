import { describe, expect, it } from "vitest";
import { CLOCK_CITIES, handAngles, timeIn } from "./clocks";

describe("horloges", () => {
  const instant = new Date("2026-12-19T20:35:00Z");

  it("donne l'heure locale de chaque fuseau", () => {
    expect(timeIn("Asia/Tokyo", instant)).toEqual({ hours: 5, minutes: 35 });
    expect(timeIn("America/New_York", instant)).toEqual({ hours: 15, minutes: 35 });
    expect(timeIn("Africa/Casablanca", instant).minutes).toBe(35);
  });

  it("calcule les angles des aiguilles depuis midi", () => {
    expect(handAngles({ hours: 15, minutes: 30 })).toEqual({ hour: 105, minute: 180 });
    expect(handAngles({ hours: 0, minutes: 0 })).toEqual({ hour: 0, minute: 0 });
  });

  it("répartit 3 villes de chaque côté de la marque", () => {
    expect(CLOCK_CITIES.start).toHaveLength(3);
    expect(CLOCK_CITIES.end).toHaveLength(3);
  });
});
