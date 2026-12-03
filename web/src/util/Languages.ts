/** A language that the Rust CLI accepts for `-l`. */
export interface Language {
  name: string;
  value: string;
}

/** The languages of the Rust CLI, with their display names. */
export const LANGUAGES: Language[] = [
  { name: "Bash", value: "bash" },
  { name: "C", value: "c" },
  { name: "C++", value: "cpp" },
  { name: "C#", value: "csharp" },
  { name: "Dart", value: "dart" },
  { name: "Elixir", value: "elixir" },
  { name: "Elm", value: "elm" },
  { name: "Go", value: "go" },
  { name: "Groovy", value: "groovy" },
  { name: "Haskell", value: "haskell" },
  { name: "Java", value: "java" },
  { name: "JavaScript", value: "javascript" },
  { name: "Julia", value: "julia" },
  { name: "Kotlin", value: "kotlin" },
  { name: "Lua", value: "lua" },
  { name: "Modelica", value: "modelica" },
  { name: "OCaml", value: "ocaml" },
  { name: "Perl", value: "perl" },
  { name: "PHP", value: "php" },
  { name: "Python", value: "python" },
  { name: "R", value: "r" },
  { name: "Ruby", value: "ruby" },
  { name: "Rust", value: "rust" },
  { name: "Scala", value: "scala" },
  { name: "SQL", value: "sql" },
  { name: "Swift", value: "swift" },
  { name: "Text / Markdown", value: "char" },
  { name: "TypeScript", value: "typescript" },
  { name: "TSX", value: "tsx" },
  { name: "Verilog", value: "verilog" },
];

/**
 * Returns the display name for a language name of the report metadata, ignoring case.
 * Returns the name itself when it is unknown.
 */
export function languageName(language: string): string {
  const value = language.toLowerCase();
  return LANGUAGES.find((l) => l.value === value)?.name ?? language;
}
