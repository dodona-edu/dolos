# Dolos libraries

The Dolos CLI is a wrapper around the Rust library `dolos-lib`, which implements the [algorithms](/about/algorithm) of the Dolos plagiarism detection pipeline.
You can use this library in your own projects:

- in [Rust](#rust), as the crate `dolos-lib`;
- in [Node.js](#node-js), as the npm package `@dodona/dolos-lib`;
- in the [browser](#webassembly), as the npm package `@dodona/dolos-core`, which only compares fingerprints that Dolos computed earlier.

We're happy to [hear](/about/contact) about any projects that use them.

## Rust

Add the library to the `Cargo.toml` file of your project, with a `lang-<language>` feature for each language you need, or the feature `all-languages`:

```toml
[dependencies]
dolos-lib = { git = "https://github.com/dodona-edu/dolos", features = ["lang-javascript"] }
```

The library is named `dolos` in your code.
Create a `Dolos` analysis with the paths of the files, then build the report:

```rust
use dolos::{Dolos, DolosConfig};
use std::path::PathBuf;

fn main() -> std::io::Result<()> {
    let files: Vec<PathBuf> = ["sample.js", "copy_of_sample.js", "copied_function.js"]
        .into_iter()
        .map(PathBuf::from)
        .collect();

    let config = DolosConfig::builder().compare(true).build()?;
    let report = Dolos::new(files, config)?.build_report();

    for pair in &report.pairs {
        println!(
            "{} - {}: {:.2}",
            pair.left_file.relative_path.display(),
            pair.right_file.relative_path.display(),
            pair.metrics.similarity,
        );
    }
    Ok(())
}
```

`Dolos::new` accepts the same inputs as the command line tool: several files, one directory, one CSV file or one archive.
`DolosConfig::builder()` has a method for every option of the command line tool.
Run `cargo doc --open` in your project to read the documentation of all types.

## Node.js

The npm package `@dodona/dolos-lib` runs a Dolos analysis from Node.js.
It is a native binding of the Rust library, so it gives the same results as the command line tool.
Use `npm` to install the library:

```shell
npm install @dodona/dolos-lib
```

The package contains a prebuilt binary for these platforms:

- Linux x64 and arm64, with glibc or musl
- Windows x64 and arm64
- macOS x64 and arm64 (Apple silicon)

Create a `Dolos` analysis with the paths of the files, then build the report.
This example logs all fragments that a list of files share:

```javascript
import { Dolos } from "@dodona/dolos-lib";

const files = [
  "sample.js",
  "copied_function.js",
  "another_copied_function.js",
  "copy_of_sample.js",
];

const dolos = new Dolos(files, { compare: true });
const report = await dolos.buildReport();

for (const pair of report.pairs) {
  for (const fragment of pair.fragments) {
    const left = fragment.leftRegion;
    const right = fragment.rightRegion;
    console.log(
      `${pair.leftFile.relativePath}:{${left.startPoint.row},${left.startPoint.column} -> ${left.endPoint.row},${left.endPoint.column}} ` +
      `matches with ${pair.rightFile.relativePath}:{${right.startPoint.row},${right.startPoint.column} -> ${right.endPoint.row},${right.endPoint.column}}`
    );
  }
}
```

The constructor reads, tokenizes and fingerprints the files.
It accepts the same inputs as the command line tool, and throws an error when an option is invalid or the input cannot be read.
The `code` of the error is the kind of the error, such as `"InvalidInput"` or `"NotFound"`.

`buildReport()` compares all files pairwise and returns a promise of the report.
You can call it once per analysis.

### Options

The second argument of the constructor holds the options.
Every option is optional and has the default of the command line tool.

| Option                     | Default                     | Description                                                                          |
| -------------------------- | --------------------------- | ------------------------------------------------------------------------------------ |
| `name`                     | the name of the input       | The name of the report.                                                              |
| `language`                 | detected from the files     | A `Language` value, such as `"python"`. Files of other languages are skipped.        |
| `kgramLength`              | `23`                        | The number of tokens in a k-gram.                                                    |
| `kgramsInWindow`           | `17`                        | The number of k-grams in a winnowing window.                                         |
| `maxFingerprintCount`      | no limit                    | Ignore a fingerprint that occurs in more than this number of files.                  |
| `maxFingerprintPercentage` | no limit                    | Ignore a fingerprint that occurs in more than this fraction (0 to 1) of the files.   |
| `template`                 | no template                 | Paths of template code. Dolos ignores the fingerprints of the template.              |
| `includeComments`          | `false`                     | Tokenize the comments of the files.                                                  |
| `compare`                  | `false`                     | Compute the fragments of every pair. Without it, only an analysis of 2 files has them. |
| `minLengthMatch`           | `1`                         | The minimum number of fingerprints in a match.                                       |
| `sortBy`                   | `"file-id"`                 | The order of the pairs: `"file-id"`, `"similarity"`, `"total-overlap"` or `"longest-fragment"`. |
| `fragmentSortBy`           | `"file-order"`              | The order of the fragments: `"kgrams-ascending"`, `"kgrams-descending"` or `"file-order"`. |

### Report

The report is a plain object:

- `metadata`: the options of the analysis, the detected `language`, the `reportName`, `createdAt` (a `Date`) and `includeFragments`.
- `files`: the analyzed files. Each file has an `id`, a `relativePath`, the `content` and `info`: the other columns of its CSV row, as `[column, value]` pairs.
- `pairs`: one pair for every two files, in the order of `sortBy`.
  Each pair has a `leftFile` and a `rightFile` (the same objects as in `files`), the `metrics` and, when `metadata.includeFragments` is `true`, the `fragments`.

The `metrics` of a pair are `similarity` (between 0 and 1), `totalLeft`, `totalRight`, `overlapLeft`, `overlapRight` and `longestMatch`.
All counts are in fingerprints.
A fragment has a `leftRegion`, a `rightRegion` and a `fingerprintCount`.
A region has a `startPoint` and an `endPoint`, each with a zero-based `row` and `column`.

The package includes TypeScript declarations for all these types.

## WebAssembly

The npm package `@dodona/dolos-core` is the core of Dolos, built for WebAssembly.
It compares sequences of fingerprints and computes the similarity metrics and the shared fragments.
It does not read or tokenize source files, so it works in the browser.
The Dolos web app uses it to compare two files side by side.

```shell
npm install @dodona/dolos-core
```

The fingerprints come from a report of the command line tool with `--include-analysis-data`:
the `fingerprints` column of [`files.csv`](/docs/output-files#files-csv) holds the fingerprints of a file,
and each `[start,end]` of its `ignoredIntervals` column is an ignored interval `{ start, end }`.

The package loads its WebAssembly code in `init()`.
Call it once, and wait for it, before you use the package.
`analyzePair` compares two sequences and returns the metrics and the matches as plain data:

```javascript
import init, { analyzePair } from "@dodona/dolos-core";

await init();

const { metrics, matches } = analyzePair(
  { fingerprints: [1, 2, 3, 4], ignored: [] },
  { fingerprints: [9, 2, 3, 4], ignored: [{ start: 3, end: 4 }] },
  { minMatchLength: 2 },
);

console.log(metrics.longestMatch); // 2
console.log(matches); // [{ leftStart: 1, rightStart: 1, length: 2 }]
```

A match gives the start of the shared fragment in both sequences, and its length, in fingerprints.

`analyze` compares many sequences at once.
It keeps the result in WebAssembly memory and converts one pair per call.
Release the result with `free()`, or declare it with `using`:

```javascript
import init, { analyze } from "@dodona/dolos-core";

await init();

const fingerprints = [[1, 2, 3, 4], [9, 2, 3, 4], [1, 2, 3, 9]];
using analysis = analyze(fingerprints, null, { minMatchLength: 1, keepMatches: true });

console.log(analysis.metrics(0, 1).similarity); // 0.75
console.log(analysis.matches(0, 2)); // [{ leftStart: 0, rightStart: 0, length: 3 }]
```

In Node.js, `init()` cannot download the WebAssembly code.
Read the file yourself and pass its bytes instead:

```javascript
import { readFile } from "node:fs/promises";
import init from "@dodona/dolos-core";

const wasm = new URL(import.meta.resolve("@dodona/dolos-core/dolos_core_wasm_bg.wasm"));
await init({ module_or_path: await readFile(wasm) });
```

The package includes TypeScript declarations with the documentation of all functions and types.
