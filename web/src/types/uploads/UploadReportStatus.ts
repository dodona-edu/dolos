export const UPLOAD_REPORT_STATUSES = [
  "queued",
  "running",
  "failed",
  "error",
  "finished",
  "purged",
  "api_error",
] as const;

export type UploadReportStatus = typeof UPLOAD_REPORT_STATUSES[number];

export function isUploadReportStatus(value: unknown): value is UploadReportStatus {
  return UPLOAD_REPORT_STATUSES.some((status) => status === value);
}
