// Language ids of the report metadata whose Monaco language id differs.
const MONACO_IDS: Partial<Record<string, string>> = {
  bash: "shell",
  tsx: "typescript",
};

/**
 * Returns the Monaco language id for the language of the report metadata, ignoring case.
 */
export function monacoLanguage(language: string): string {
  return MONACO_IDS[language.toLowerCase()] ?? language.toLowerCase();
}
