# Running Dolos CLI

This tutorial describes how you can perform source code plagiarism detection by running Dolos on your local system.
It uses a sample set of source files contained in this [ZIP-file](/simple-dataset.zip).
Download the ZIP-file and extract the source files if you want to run the analysis yourself.
On Unix, this can be done by running the following commands in your terminal:

```shell
wget https://dolos.ugent.be/simple-dataset.zip    # download the ZIP archive
unzip simple-dataset.zip                          # extract the ZIP archive
ls                                                # list extracted source files
# another_copied_function.js  copied_function.js  copy_of_sample.js  info.csv  sample.js
```

## Simple start

The easiest way to detect plagiarism is to pass all files you want to inspect to `dolos run`:

```shell
dolos run another_copied_function.js copied_function.js copy_of_sample.js sample.js
# or shorter using file globbing (does not work on Windows)
dolos run *.js
# or by passing an info.csv file
dolos run info.csv
# or by passing a ZIP-archive
dolos run simple-dataset.zip
```

Dolos detects the programming language from the file extensions, but you can also set it with the `-l` or `--language` flag, for example `dolos run -l javascript *.js`.
Files of other languages are skipped, and Dolos tells you how many files it skipped.

The output in your terminal should look like this:

```
reading 4 files
fingerprinting 4 JavaScript files
comparing 6 pairs
another_copied_function.js - copied_function.js (sim: 0.00%, longest: 0, left: 0/24, right: 0/11)
another_copied_function.js - copy_of_sample.js (sim: 34.17%, longest: 14, left: 18/24, right: 23/96)
another_copied_function.js - sample.js (sim: 34.17%, longest: 14, left: 18/24, right: 23/96)
copied_function.js - copy_of_sample.js (sim: 14.95%, longest: 8, left: 8/11, right: 8/96)
copied_function.js - sample.js (sim: 14.95%, longest: 8, left: 8/11, right: 8/96)
copy_of_sample.js - sample.js (sim: 100.00%, longest: 96, left: 96/96, right: 96/96)
```

Each line shows a pair of files with its similarity and the length of the longest shared fragment.
`left` and `right` show how many fingerprints of each file the pair shares, out of all fingerprints of that file.
See [how Dolos works](/about/algorithm) for the meaning of these numbers.

When you analyze exactly two files, Dolos also shows the fragments the two files share, side by side.

::: tip
You can show all command line options by passing the `-h` or `--help` flag, or by running `dolos help run`.
:::

## Input files

`dolos run` accepts these inputs:

- a list of source files;
- one CSV file with a `filename` column that lists the files to analyze, such as `info.csv`;
- one directory: Dolos analyzes the files that the `info.csv` file at its top level lists, or all files in the directory and its subdirectories when it has no `info.csv` file;
- one archive (`.zip`, `.tar`, `.tar.gz`, `.tgz`, `.tar.bz2`, `.tbz` or `.tbz2`), which Dolos reads as a directory.

## Adding metadata

You can improve the plagiarism detection report by adding metadata to your submissions (submission time, labels, author name, ...).
See the page about [adding metadata](/docs/adding-metadata) to see how.

## Ignoring template code

Programming exercises often have code in common that is not plagiarised. For example: class and method definitions, given test cases, boilerplate code, ...
Dolos will often detect these code fragments as similar and include them in the similarity score, making it harder to spot actual plagiarism.

With the `-t <path>` or `--template <path>` option, you can add a _template_ (often also called _boilerplate_) to the analysis.
Code fragments from analysed solutions that match with the template will be ignored, and these fingerprints will not count towards similarity.
The template can be a file, a directory, a CSV file or an archive.
Repeat the option to give several templates.

In addition, it is also possible to **automatically detect** common code.
By passing `-m <integer>` or `--max-fingerprint-count <integer>` you can specify a maximum number of files a code fragment can occur in before it is ignored.
With `-M <fraction>` or `--max-fingerprint-percentage <fraction>` you can specify this number as a fraction of the number of analysed files, between 0 and 1.
Dolos rounds the resulting number of files to the nearest integer, with a minimum of 1.
When you give both options, the lower limit applies.
You can combine these options with a template.

Example usage:

```sh
# Ignore all code fragments occurring in more than half of the files,
# or occurring in template.js
dolos run -M 0.5 -t template.js solutions/*.js
```

## Modifying plagiarism detection parameters

The plagiarism detection parameters can be altered by passing the relevant arguments when running Dolos.
See [how Dolos works](/about/algorithm) for more information about what influence these parameters have on an analysis.

If running Dolos takes too long or consumes too much memory, tweaking these parameters might help.
We recommend to increase the **window length** (`-w`) first, before altering the **_k_-gram length** (`-k`).

### Window length

Short: `-w <integer>`, long: `--kgrams-in-window <integer>`, default: `17`.

Sets the window length (in _k_-grams) used by the [winnowing algorithm](/about/algorithm).
The winnowing algorithm selects one _k_-gram from each overlapping window of `w` subsequent _k_-grams.
This may result in a `w`-fold reduction of the memory usage.

Larger values decrease memory usage and runtime, but result in fewer detections and therefore also decrease the accuracy of plagiarism detection.

### _k_-gram length

Short: `-k <integer>`, long: `--kgram-length <integer>`, default: `23`.

Sets the number of _tokens_ in a _k_-gram.
This determines the shortest matchable unit:
common fragments between two files that are shorter than $$k$$ tokens will not be found during plagiarism detection.

Larger values decrease memory usage and runtime, but result in fewer detections and therefore also decrease the accuracy of plagiarism detection.

### Minimum fragment length

Short: `-s <integer>`, long: `--min-length-match <integer>`, default: `1`.

Sets the minimum number of fingerprints in a shared fragment.
Shorter fragments are not shown and do not count towards the similarity.

### Comments

Dolos leaves out the comments of the source files.
Pass `-C` or `--include-comments` to analyze the comments as well.

## Output format

Set the `-f` or `--output-format` flag to specify how Dolos reports its analysis results.
Formatting options are:

 - **terminal**: outputs analysis results in your terminal in plain text format (default)
 - **csv**: writes the results as a directory of CSV files
 - **web**: writes the results as a directory of CSV files and opens an interactive web app in your browser that allows a visual exploration of the analysis results

Use the **web** option to explore the plagiarism detection results in an interactive web app:

```shell
dolos run -f web *.js
```

This will display an analysis report in your browser,
giving you the most interactive way to explore the results of plagiarism detection.
The report is available at <http://localhost:3000> until you stop Dolos with Control-C.
Use `-p` and `-H` to choose another port and host, and `--no-open` to keep Dolos from opening your browser.

The report should look like [this](https://dolos.ugent.be/demo/sample/).

The **csv** and **web** options write the report to a new directory named `dolos-report-<timestamp>-<name>` in the current directory.
Use `-o <directory>` or `--output-destination <directory>` to choose another directory, which must not exist yet.
The [report format](/docs/output-files) page describes the files in this directory.

These options change what the report contains:

- `-c` or `--compare` keeps the shared fragments of every pair, also when you analyze more than two files.
  In the terminal, Dolos then shows the fragments of every pair, and the CSV report gets a `fragments.csv` file.
- `--include-analysis-data` adds the fingerprints of each file to the CSV report.
  The web app needs this data to compare two files side by side, so `-f web` always includes it.
- `--sort-by` sets the order of the pairs: `file-id` (the default), `similarity`, `total-overlap` or `longest-fragment`.
- `-b` or `--fragment-sort-by` sets the order of the fragments of a pair: `file-order` (the default), `kgrams-ascending` or `kgrams-descending`.
- `-n <name>` or `--name <name>` sets the name of the report. By default, Dolos picks a name from the input, such as the name of the directory or the archive.

## Serving generated reports

You can explore a report that `-f web` or `-f csv` wrote earlier in the interactive web app, without analyzing the source files again:

```shell
dolos serve dolos-report-20261130T091943248Z-simple-dataset/
```

This opens the same web app as the `-f web` option, at <http://localhost:3000> by default.
`dolos serve` accepts the same `-p`, `-H` and `--no-open` options.

The web app needs the analysis data of the report to compare two files side by side.
`-f web` always includes this data, but `-f csv` only includes it with `--include-analysis-data`.
A report without it still opens, but its pair view cannot compare the two files.

## Messages

Dolos shows the steps of an analysis and its warnings, such as skipped files, in your terminal.
Pass `-q` or `--quiet` to hide the steps, and `-qq` to hide the warnings as well.
