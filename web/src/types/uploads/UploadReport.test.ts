import { describe, it, expect } from "vitest";
import { Report } from "./UploadReport";
import { UploadReportStatus } from "./UploadReportStatus";

const makeReport = (status: UploadReportStatus, stderr: string | null = null): Report =>
  Report.fromResponse({
    id: "1",
    name: "report",
    created_at: "2026-12-07T10:00:00Z",
    status,
    url: "https://dolos.example/api/reports/1",
    stderr,
    error: null,
  });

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

describe("Report.hasWarnings", () => {
  it("is true for a finished report with stderr", () => {
    expect(makeReport("finished", "warning: skipped a.txt\n").hasWarnings()).toBe(true);
  });

  it("is false for a finished report with an empty stderr", () => {
    expect(makeReport("finished", "\n").hasWarnings()).toBe(false);
    expect(makeReport("finished").hasWarnings()).toBe(false);
  });

  it("is false for a failed report", () => {
    expect(makeReport("failed", "error: no files\n").hasWarnings()).toBe(false);
  });
});
