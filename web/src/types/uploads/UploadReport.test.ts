import { describe, it, expect } from "vitest";
import { Report } from "./UploadReport";

describe("Report", () => {
  it("keeps the shared flag after a round trip through storage", () => {
    const report = Report.fromResponse(
      {
        id: "1",
        name: "Shared",
        created_at: "2026-12-07T10:00:00Z",
        status: "finished",
        url: "https://dolos.example/api/reports/1",
        stderr: null,
        error: null,
      },
      "shared",
      true,
    );

    const [restored] = Report.arrayFromSerialized(JSON.stringify([report]));

    expect(restored.fromSharing).toBe(true);
  });
});
