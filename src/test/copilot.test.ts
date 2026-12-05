import { describe, it, expect } from "vitest";
import { buildFacts, CopilotFacts } from "@/lib/copilot";

const t0 = Date.parse("2026-12-05T08:00:00Z");
const series = { time: ["2026-12-05T08:00:00Z", "2026-12-05T09:00:00Z", "2026-12-05T10:00:00Z"], wind: [10, 14, 18], gust: [14, 20, 26], windDir: [45, 50, 60], wave: [0.4, null, 1.1], waveDir: [0, 0, 0] };
const fc = (lat: number) => ({ lat, lon: 13, series, windOk: true, waveOk: true });

describe("copilot facts", () => {
  it("uses the forecast at each waypoint's passage time and keeps missing values null", () => {
    const f = buildFacts({ from: "A", to: "B", sail: false, speedKn: 6, thresholds: { wind: 20, wave: 1 },
      stops: [{ arrival: t0, distanceNm: 0 } as never, { arrival: t0 + 3600_000, distanceNm: 6 } as never],
      forecasts: [fc(45), fc(45.1)], worst: null, notices: [], ais: [] });
    expect(f.points[0]!.wind).toBe(10);
    expect(f.points[1]!.wind).toBe(14);
    expect(f.points[1]!.wave).toBeNull();
    expect(CopilotFacts.safeParse(f).success).toBe(true);
  });
  it("gives null weather outside forecast coverage instead of a nearby hour", () => {
    const f = buildFacts({ from: "A", to: "B", sail: true, speedKn: 6, thresholds: { wind: 20, wave: 1 },
      stops: [{ arrival: t0, distanceNm: 0 } as never, { arrival: t0 + 10 * 3600_000, distanceNm: 60 } as never],
      forecasts: [fc(45), fc(45.1)], worst: null, notices: [], ais: [] });
    expect(f.points[1]!.wind).toBeNull();
    expect(f.propulsion).toBe("vela");
  });
});
