import { describe, it, expect } from "vitest";
import { parseClouds, nowIndex } from "@/lib/clouds";
const p = (v: (number | null)[]) => ({ hourly: { time: [0, 3600], cloud_cover: v } });
describe("clouds", () => {
  it("keeps missing cells null and drops empty hours", () => {
    const g = parseClouds([p([50, null]), p([120, null])], 1, 2)!;
    expect(g.times).toEqual([0]); expect(g.cover[0]).toEqual([50, 100]);
  });
  it("rejects wrong point count", () => { expect(parseClouds([p([1])], 1, 2)).toBeNull(); });
  it("starts at the current hour", () => { expect(nowIndex([0, 3600_000, 7200_000], 3700_000)).toBe(1); });
});
