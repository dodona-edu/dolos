# Changes in Dolos 3

Dolos 3 replaces the analysis of Dolos 2, which was written in TypeScript, by a new implementation in Rust.
The web app and the way you use Dolos stay the same, but some results, options and file formats changed.
This page lists these changes.

## Reports of Dolos 2

The web app of Dolos 3 cannot open the reports of Dolos 2.
At the upgrade to Dolos 3, the server deletes all reports of Dolos 2, together with their uploaded files.
To see the results of an older analysis, upload the same files again.

This also applies to a [self-hosted](/docs/hosting-dolos) server: the upgrade to Dolos 3 deletes all stored reports and datasets.

## Differences in the results

Dolos 3 uses the same algorithm as Dolos 2, so most results stay the same.
Some details changed, and they can change the metrics of a pair a little:

- **Fingerprints.** When several _k_-grams in a window have the same smallest hash, Dolos 3 always picks the last one, and never picks the same fingerprint twice.
  Dolos 2 sometimes picked a fingerprint twice, which changed the similarity of some pairs.
- **Longest fragment.** Dolos 3 gives the length of the longest fragment that two files share.
  Dolos 2 could join fragments across fingerprints that only one of the files contains, so its value was sometimes higher, and it depended on which file came first.
- **Parsers.** Dolos 3 uses newer versions of the Tree-sitter parsers, which give other tokens for some code, such as the strings of Python.
- **Comments.** Both versions leave out comments, unless you pass `-C`.
  Dolos 3 recognizes comments in every language, such as the block comments of Modelica, which Dolos 2 kept.
- **Minimum fragment length.** Dolos 3 leaves out fragments shorter than `-s` from the similarity as well.
  Dolos 2 accepted this option, but did not use it.
- **Common code.** With `-M`, Dolos 3 rounds the number of files to the nearest integer, with a minimum of 1.
  Dolos 2 rounded down.
  When you give both `-m` and `-M`, the lower limit applies, where Dolos 2 always used `-m`.
- **Plain text.** With `-l char`, text with characters outside ASCII gives slightly other fingerprints.

## Languages

Dolos 3 supports [29 programming languages](/about/languages) and plain text.
Dart, Elixir, Haskell, Julia, Kotlin, Lua, Perl, Ruby and Swift are new.

The `-l` option accepts the names of the languages in any case, and some other names, such as `golang`.
The name `c-sharp` of Dolos 2 is now `csharp` or `c#`.

You can no longer add a Tree-sitter parser to an installed Dolos, because Dolos 3 builds its parsers into the program.
See [add a new language](/docs/adding-languages).

## Metadata

The web app only reads the label of a submission from the `labels` column of `info.csv`.
Dolos 2 also accepted a `label` column.
See [adding metadata](/docs/adding-metadata).

## The CLI

The Dolos CLI no longer needs Node.js, it is a single program.
You can still [install it with npm](/docs/installation), or use the [Docker image](/docs/docker).
`run` is no longer the default command, so always write `dolos run`, also with the Docker image.

These options changed:

| Dolos 2                             | Dolos 3                                                                     |
|-------------------------------------|-----------------------------------------------------------------------------|
| `-i, --ignore <path>`               | `-t, --template <path>`, which also accepts a directory, a CSV file or an archive, and can be repeated |
| `-s, --min-fragment-length`         | `-s, --min-length-match`                                                    |
| `-L, --limit-results`               | removed                                                                     |
| `-S, --min-similarity`              | removed                                                                     |
| `-v, --version`                     | `-V, --version`                                                             |
| `-V, --verbose`                     | `-v, --verbose`, and the new `-q, --quiet`                                  |
| `--sort-by`, default `total overlap` | `--sort-by` with the values `file-id` (the default), `similarity`, `total-overlap` and `longest-fragment` |
| `-b`, with values such as `kgrams ascending` | `-b`, with the values `kgrams-ascending`, `kgrams-descending` and `file-order` |

These options are new:

- `--include-analysis-data` adds the fingerprints of each file to the report.
- `-c` also writes the fragments of every pair to the CSV report.

## Report format

The CSV report of the CLI has a new format, see the [report format](/docs/output-files).
The main changes:

- `kgrams.csv` is gone, and Dolos writes the fragments to `fragments.csv` instead.
- `pairs.csv` has new columns, and refers to the files by their id.
- `files.csv` holds the columns of `info.csv` in its `info` column, and the report no longer has a copy of `info.csv`.
- `files.csv` has no `ast` and `mapping` columns any more.

## Libraries

The npm packages of Dolos changed:

- `@dodona/dolos-lib` is now a binding of the Rust library, with a new API.
- `@dodona/dolos-core` is now the WebAssembly build of the Rust core, with a new API.
- `@dodona/dolos-parsers` is no longer maintained, because Dolos 3 builds its parsers into the program.

See [the Dolos libraries](/docs/library) for the new API.
