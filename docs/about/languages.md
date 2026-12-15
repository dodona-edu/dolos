---
next:
  text: "Adding a language to Dolos"
  link: /docs/adding-languages
---

# How Dolos handles programming languages

Your choice of programming languages in teaching should not restrict how easily you can detect plagiarism.
That's why the plagiarism detection pipeline of Dolos is built on top of a generic parser model that supports the broadest possible array of programming languages.

![Tree-sitter logo](https://tree-sitter.github.io/tree-sitter/assets/images/tree-sitter-small.png)

Dolos uses [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) parsers to process source files.
As such, Dolos can support every programming language for which a Tree-sitter parser is available.
[The list of available parsers](https://github.com/tree-sitter/tree-sitter/wiki/List-of-parsers) is sheer endless and still growing.

## Supported programming languages

Dolos supports these programming languages out of the box.
It detects the language from the file extensions, or you can choose it yourself with the `-l` option of the CLI.
The `-l` option accepts the name of the language or one of its other names, in any case.

| Language   | File extensions                                                          | Names for `-l`            |
|------------|--------------------------------------------------------------------------|---------------------------|
| Bash       | `.sh`, `.bash`                                                           | `bash`, `shell`, `sh`     |
| C          | `.c`, `.h`                                                               | `c`                       |
| C++        | `.cpp`, `.hpp`, `.cc`, `.cp`, `.cxx`, `.c++`, `.h`, `.hh`, `.hxx`, `.h++` | `c++`, `cpp`              |
| C#         | `.cs`, `.csx`                                                            | `c#`, `csharp`            |
| Dart       | `.dart`                                                                  | `dart`                    |
| Elixir     | `.ex`, `.exs`                                                            | `elixir`                  |
| Elm        | `.elm`                                                                   | `elm`                     |
| Go         | `.go`                                                                    | `go`, `golang`            |
| Groovy     | `.groovy`, `.gvy`, `.gy`, `.gsh`                                         | `groovy`                  |
| Haskell    | `.hs`, `.lhs`                                                            | `haskell`                 |
| Java       | `.java`                                                                  | `java`                    |
| JavaScript | `.js`                                                                    | `javascript`, `js`        |
| Julia      | `.jl`                                                                    | `julia`                   |
| Kotlin     | `.kt`, `.kts`                                                            | `kotlin`                  |
| Lua        | `.lua`                                                                   | `lua`                     |
| Modelica   | `.mo`                                                                    | `modelica`                |
| OCaml      | `.ml`                                                                    | `ocaml`                   |
| Perl       | `.pl`, `.pm`, `.t`                                                       | `perl`                    |
| PHP        | `.php`, `.php3`, `.php4`, `.php5`, `.php7`, `.phps`, `.phpt`, `.phtml`   | `php`                     |
| Python     | `.py`, `.py3`                                                            | `python`, `py`            |
| R          | `.r`                                                                     | `r`                       |
| Ruby       | `.rb`, `.rbw`                                                            | `ruby`                    |
| Rust       | `.rs`                                                                    | `rust`                    |
| Scala      | `.scala`, `.sc`                                                          | `scala`                   |
| SQL        | `.sql`                                                                   | `sql`                     |
| Swift      | `.swift`                                                                 | `swift`                   |
| TSX        | `.tsx`                                                                   | `tsx`                     |
| TypeScript | `.ts`                                                                    | `typescript`, `ts`        |
| Verilog    | `.v`, `.vh`                                                              | `verilog`                 |

C and C++ share the extension `.h`.
When Dolos cannot choose between them, for example when all files are header files, choose the language with `-l`.

## Plain text

Dolos can also compare plain text, such as essays, with one token per character.
Use `-l char` for plain text.
Dolos detects plain text from the extensions `.txt` and `.md`, but only when none of the files belongs to a programming language.

## Requesting support for a new language

If you're using Dolos and your programming language of choice is not in the above list, you can request support
on our [issue tracker on GitHub](https://github.com/dodona-edu/dolos/issues/1029) or [by contacting us](/about/contact).
You can also [add the language to Dolos yourself](/docs/adding-languages).
