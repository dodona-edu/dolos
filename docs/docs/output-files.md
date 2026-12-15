# Report format

With `-f csv` or `-f web`, the Dolos CLI writes its report as CSV files to a new directory.
This page describes these files, so you can process the results with your own tools.
You can open the directory in the web app again with [`dolos serve`](/docs/running#serving-generated-reports).

| File            | Contents                                                     |
|-----------------|--------------------------------------------------------------|
| `metadata.csv`  | the settings of the analysis                                 |
| `files.csv`     | one row per analyzed file                                    |
| `pairs.csv`     | one row per pair of files, with its similarity metrics       |
| `fragments.csv` | one row per fragment that two files share                    |

Dolos only writes `fragments.csv` when the report keeps the fragments: when you analyze exactly two files, or when you pass `-c`.
The value of `includeFragments` in `metadata.csv` tells you whether the report has this file.

All counts are in fingerprints, see [how Dolos works](/about/algorithm).
A region in a file is a list `[startRow,startCol,endRow,endCol]` of its start and end position.
Rows and columns start at 0, and a column counts the bytes of the line in UTF-8.

## metadata.csv

The file has two columns, `property` and `value`, with one row per setting:

| Property                  | Value                                                                                           |
|---------------------------|-------------------------------------------------------------------------------------------------|
| `reportName`              | the name of the report                                                                          |
| `createdAt`               | the time of the analysis, such as `2026-12-15T07:26:55.04003168Z`                               |
| `language`                | the language of the files, such as `Python`, `Javascript` or `CSharp`                           |
| `kgramLength`             | the _k_-gram length (`-k`)                                                                      |
| `kgramsInWindow`          | the window length (`-w`)                                                                        |
| `minLengthMatch`          | the minimum fragment length (`-s`)                                                              |
| `includeComments`         | `true` when the analysis included comments (`-C`)                                               |
| `includeFragments`        | `true` when the report has `fragments.csv`                                                      |
| `includeAnalysisData`     | `true` when `files.csv` has the analysis data                                                   |
| `maxFingerprintFileCount` | the maximum number of files a fingerprint may occur in, from `-m` and `-M`, or `null` without a limit |
| `sortBy`                  | the order of the pairs, such as `FileId` or `Similarity`                                        |
| `fragmentSortBy`          | the order of the fragments, such as `FileOrder`                                                 |
| `template`                | the paths of the templates (`-t`), as a JSON list                                               |

The `language` value is also a valid value for the `-l` option.

## files.csv

| Column               | Value                                                                                         |
|----------------------|-----------------------------------------------------------------------------------------------|
| `id`                 | the id of the file, starting at 0                                                             |
| `path`               | the path of the file, relative to the input directory, the CSV file or the archive            |
| `content`            | the source code of the file                                                                   |
| `fingerprints`       | the fingerprints of the file, as a list of numbers                                            |
| `fingerprintRegions` | the region of each fingerprint, as a list of regions                                          |
| `ignoredIntervals`   | the fingerprints that the analysis ignored, as a list of `[start,end]` intervals of fingerprint indices, where `end` is not part of the interval |
| `info`               | the other columns of the file in `info.csv`, as a JSON object                                 |

The columns `fingerprints`, `fingerprintRegions` and `ignoredIntervals` hold the analysis data.
They are empty unless you pass `--include-analysis-data` or use `-f web`.

The `info` column holds the columns of the row of the file in [`info.csv`](/docs/adding-metadata), except `filename`, in the order of `info.csv`.
For example: `{"full_name":"Alice","labels":"group1","created_at":"2019-07-23 17:12:33 +0200"}`.
Dolos does not interpret these values, and the column is empty when the file has no row in an `info.csv` file.

## pairs.csv

| Column            | Value                                                                     |
|-------------------|---------------------------------------------------------------------------|
| `id`              | the id of the pair, starting at 0                                         |
| `leftFileId`      | the id of the first file in `files.csv`                                   |
| `rightFileId`     | the id of the second file in `files.csv`, always larger than `leftFileId` |
| `similarity`      | `totalOverlap` divided by `totalLeft + totalRight`, between 0 and 1       |
| `longestFragment` | the length of the longest shared fragment                                 |
| `overlapLeft`     | the number of fingerprints of the left file that the pair shares          |
| `overlapRight`    | the number of fingerprints of the right file that the pair shares         |
| `totalLeft`       | the number of fingerprints of the left file that are not ignored          |
| `totalRight`      | the number of fingerprints of the right file that are not ignored         |
| `totalOverlap`    | `overlapLeft + overlapRight`                                              |

The file has a row for every pair of files, also for pairs that share nothing.
The `id` of a pair follows the order of the file ids, `(0,1)`, `(0,2)`, …, `(1,2)`, …, and does not depend on `--sort-by`.

## fragments.csv

| Column             | Value                                          |
|--------------------|------------------------------------------------|
| `leftFileId`       | the id of the left file of the pair            |
| `rightFileId`      | the id of the right file of the pair           |
| `leftRegion`       | the region of the fragment in the left file    |
| `rightRegion`      | the region of the fragment in the right file   |
| `fingerprintCount` | the number of fingerprints in the fragment     |
