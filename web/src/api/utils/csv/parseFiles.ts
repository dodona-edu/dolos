import { names, animals, uniqueNamesGenerator } from "unique-names-generator";
import { File, Label, Legend, Selection } from "@/api/models";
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
  ast: string;
  mapping: string;
  amountOfKgrams?: string;
  ignored?: string;
  extra?: string;
}

/**
 * The fields of the `extra` column of `files.csv` that the web app reads.
 */
interface FileExtra {
  createdAt?: string;
  fullName?: string;
  labels?: string;
}

function parseExtra(json: string): FileExtra {
  const extra: unknown = JSON.parse(json);
  if (!isRecord(extra)) {
    return {};
  }
  return {
    createdAt: optionalString(extra.createdAt),
    fullName: optionalString(extra.fullName),
    labels: optionalString(extra.labels),
  };
}

function isString(value: unknown): value is string {
  return typeof value === "string";
}

function isSelection(value: unknown): value is Selection {
  return (
    isRecord(value) &&
    typeof value.startRow === "number" &&
    typeof value.startCol === "number" &&
    typeof value.endRow === "number" &&
    typeof value.endCol === "number"
  );
}

export interface ParseFilesResult {
  files: File[];
  ignoredFile?: File;
  labels: Legend;
  hasLabels: boolean;
  hasUnlabeled: boolean;
  hasTimestamps: boolean;
}

export function parseFiles(fileData: FileRow[]): ParseFilesResult {
  const randomName = (): string =>
    uniqueNamesGenerator({ dictionaries: [names], length: 1 });
  const randomLabel = (): string =>
    uniqueNamesGenerator({
      dictionaries: [animals],
      style: "capital",
      length: 1,
    });

  const timeOffset = Math.random() * 1000 * 60 * 60 * 24 * 20;

  const files: File[] = [];
  const labels: Legend = {};
  let ignoredFile: File | undefined;
  let hasLabels = false;
  let hasUnlabeled = false;
  let hasTimestamps = false;

  for (const row of fileData) {
    const ext = row.path.split(".").pop() ?? "";
    const extra = parseExtra(row.extra || "{}");
    const timestamp = extra.createdAt ? new Date(extra.createdAt) : undefined;
    hasTimestamps = hasTimestamps || !!timestamp;
    const ast = parseJsonArray(row.ast, isString);

    let label: Label;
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
      label = labels[extra.labels];
    } else {
      hasUnlabeled = true;
      label = DEFAULT_LABEL;
    }

    const pseudoName = randomName();
    const pseudoPath = `${pseudoName}.${ext}`;
    const file: File = {
      id: Number(row.id),
      path: row.path,
      shortPath: "",
      content: row.content,
      astAndMappingLoaded: true,
      ast,
      mapping: parseJsonArray(row.mapping, isSelection),
      amountOfKgrams: row.amountOfKgrams
        ? Number(row.amountOfKgrams)
        : ast.length,
      ignored: row.ignored === "true",
      label,
      extra: { timestamp, fullName: extra.fullName, labels: extra.labels },
      pseudo: {
        path: pseudoPath,
        shortPath: pseudoPath,
        fullName: pseudoName,
        timestamp: timestamp
          ? new Date(timestamp.getTime() - timeOffset)
          : undefined,
      },
      original: {
        path: row.path,
        shortPath: "",
        fullName: extra.fullName,
        timestamp,
        labels: extra.labels,
      },
    };

    if (!file.ignored) {
      files[file.id] = file;
    } else {
      ignoredFile = file;
    }
  }

  const commonPath = commonFilenamePrefix(Object.values(files));
  for (const file of Object.values(files)) {
    file.shortPath = file.path.substring(commonPath.length);
    file.original.shortPath = file.shortPath;
  }

  // Assign colors and pseudo-labels alphabetically for consistency.
  const sortedLabels = Object.values(labels).sort((a, b) =>
    a.name.localeCompare(b.name),
  );
  for (let i = 0; i < sortedLabels.length; i++) {
    sortedLabels[i].color = COLOR_CATEGORY20[i % COLOR_CATEGORY20.length];
    sortedLabels[i].pseudoLabel = randomLabel();
  }

  if (hasUnlabeled) {
    labels[DEFAULT_LABEL.name] = DEFAULT_LABEL;
  }

  return { files, ignoredFile, labels, hasLabels, hasUnlabeled, hasTimestamps };
}
