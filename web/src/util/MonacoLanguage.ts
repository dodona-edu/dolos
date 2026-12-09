import { MetadataValue } from "@/api/models";

// Language names of the report metadata whose Monaco language id is not the lowercase name.
const MONACO_IDS: Partial<Record<string, string>> = {
  Bash: "shell",
  Tsx: "typescript",
};

/**
 * Returns the Monaco language id for a language name of the report metadata,
 * or `undefined` when the name is not a string.
 */
export function monacoLanguage(
  language: MetadataValue | undefined,
): string | undefined {
  if (typeof language !== "string") {
    return undefined;
  }
  return MONACO_IDS[language] ?? language.toLowerCase();
}
