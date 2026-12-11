import { names, animals, uniqueNamesGenerator } from "unique-names-generator";
import { DateTime } from "luxon";
import { AnalysisData, File, Interval, Label, Legend, Region } from "@/api/models";
import { commonFilenamePrefix } from "@/api/utils/file";
import { isRecord, optionalString, parseJsonArray } from "@/api/utils/json";

export const DEFAULT_LABEL: Label = {
  name: "No label",
  color: "#666",
  selected: true,
  pseudoLabel: "No label",
  originalLabel: "No label",
};

const COLOR_CATEGORY20 = [
  "#1f77b4",
  "#ff7f0e",
  "#2ca02c",
  "#d62728",
  "#9467bd",
  "#8c564b",
  "#e377c2",
  "#bcbd22",
  "#17becf",
  "#aec7e8",
  "#ffbb78",
  "#98df8a",
  "#ff9896",
  "#c5b0d5",
  "#c49c94",
  "#f7b6d2",
  "#dbdb8d",
  "#9edae5",
];

/**
 * A row of `files.csv`.
 */
export interface FileRow {
  id: string;
  path: string;
  content: string;
  fingerprints?: string;
  fingerprintRegions?: string;
  ignoredIntervals?: string;
  info?: string;
}

function isNumber(value: unknown): value is number {
  return typeof value === "number";
}

function isRegion(value: unknown): value is Region {
  return Array.isArray(value) && value.length === 4 && value.every(isNumber);
}

function isInterval(value: unknown): value is Interval {
  return Array.isArray(value) && value.length === 2 && value.every(isNumber);
}

// Parse the analysis data columns of a row of `files.csv`.
// The columns are empty when the report has no analysis data.
function parseAnalysisData(row: FileRow): AnalysisData | undefined {
  if (!row.fingerprints) return undefined;
  return {
    fingerprints: parseJsonArray(row.fingerprints, isNumber),
    regions: parseJsonArray(row.fingerprintRegions ?? "[]", isRegion),
    ignored: parseJsonArray(row.ignoredIntervals ?? "[]", isInterval),
  };
}

// Parse a `created_at` value with the JavaScript date parser, as Dolos 2 did.
// The Dodona format `2019-07-23 17:12:33 +0200` is also parsed in browsers whose date parser rejects it.
function parseTimestamp(value: string | undefined): Date | undefined {
  if (!value) return undefined;
  const date = new Date(value);
  if (!isNaN(date.getTime())) return date;
  const dodona = DateTime.fromFormat(value, "yyyy-MM-dd HH:mm:ss ZZZ", { setZone: true });
  return dodona.isValid ? dodona.toJSDate() : undefined;
}

// Parse the name, the label and the timestamp from the `info` JSON column of a row of `files.csv`.
// A value is undefined when the column is empty or absent, or when it has no such key.
function parseExtra(row: FileRow): File["extra"] {
  const info: unknown = JSON.parse(row.info || "{}");
  if (!isRecord(info)) return {};
  return {
    fullName: optionalString(info.full_name) || undefined,
    labels: optionalString(info.labels) || optionalString(info.label) || undefined,
    timestamp: parseTimestamp(optionalString(info.created_at)),
  };
}

export interface ParseFilesResult {
  files: File[];
  labels: Legend;
  hasLabels: boolean;
  hasUnlabeled: boolean;
  hasTimestamps: boolean;
}

export function parseFiles(fileData: FileRow[]): ParseFilesResult {
  const randomName = (): string => uniqueNamesGenerator({ dictionaries: [names], length: 1 });
  const randomLabel = (): string => uniqueNamesGenerator({ dictionaries: [animals], style: "capital", length: 1 });

  const timeOffset = Math.random() * 1000 * 60 * 60 * 24 * 20;

  const files: File[] = [];
  const labels: Legend = {};
  let hasLabels = false;
  let hasUnlabeled = false;
  let hasTimestamps = false;

  for (const row of fileData) {
    const ext = row.path.split(".").pop() ?? "";
    const extra = parseExtra(row);
    hasTimestamps = hasTimestamps || !!extra.timestamp;
    const analysisData = parseAnalysisData(row);
    const file = {
      id: parseInt(row.id),
      path: row.path,
      content: row.content,
      analysisData,
      amountOfKgrams: analysisData?.fingerprints.length ?? 0,
      extra,
    } as File;

    if (extra.labels) {
      hasLabels = true;
      if (!labels[extra.labels]) {
        labels[extra.labels] = {
          name: extra.labels,
          selected: true,
          originalLabel: extra.labels,
          color: "",
          pseudoLabel: "",
        };
      }
      file.label = labels[extra.labels];
    } else {
      hasUnlabeled = true;
      file.label = DEFAULT_LABEL;
    }

    const pseudoName = randomName();
    const pseudoPath = `${pseudoName}.${ext}`;
    file.pseudo = {
      path: pseudoPath,
      shortPath: pseudoPath,
      fullName: pseudoName,
      timestamp: extra.timestamp ? new Date(extra.timestamp.getTime() - timeOffset) : undefined,
    };
    file.original = {
      path: row.path,
      shortPath: "",
      fullName: extra.fullName,
      timestamp: extra.timestamp,
      labels: extra.labels,
    };

    files[file.id] = file;
  }

  const commonPath = commonFilenamePrefix(Object.values(files));
  for (const file of Object.values(files)) {
    file.shortPath = file.path.substring(commonPath.length);
    file.original.shortPath = file.shortPath;
  }

  // Assign colors and pseudo-labels alphabetically for consistency.
  const sortedLabels = Object.values(labels).sort((a, b) => a.name.localeCompare(b.name));
  for (let i = 0; i < sortedLabels.length; i++) {
    sortedLabels[i].color = COLOR_CATEGORY20[i % COLOR_CATEGORY20.length];
    sortedLabels[i].pseudoLabel = randomLabel();
  }

  if (hasUnlabeled) {
    labels[DEFAULT_LABEL.name] = DEFAULT_LABEL;
  }

  return { files, labels, hasLabels, hasUnlabeled, hasTimestamps };
}
