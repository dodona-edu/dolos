# Add a new language

Dolos is built on top of a [generic parser model](/about/languages) to achieve loose coupling with specific programming languages.
As a result, it is fairly easy to add support for additional programming languages if a suitable [Tree-sitter](https://tree-sitter.github.io/tree-sitter/) parser is available.

Dolos builds the parsers of all supported languages into the program.
You cannot add a parser to an installed Dolos, a new language needs a change to the source code of Dolos.
[Let us know](https://github.com/dodona-edu/dolos/issues/1029) if you want to use a language that is not supported yet, or add it yourself as described below.

## Check availability

To check whether Dolos supports your programming language, run:

```shell
dolos run -l cobol *.cob
```

If Dolos does not know the language, you'll get this error message:

```
error: invalid value 'cobol' for '--language <LANGUAGE>': unknown language: 'cobol'
```

The page [supported programming languages](/about/languages) lists all languages that Dolos supports.

## Find a parser

Search an appropriate parser in the [list of parsers](https://github.com/tree-sitter/tree-sitter/wiki/List-of-parsers) of Tree-sitter
or [on the Tree-sitter GitHub page](https://github.com/tree-sitter).
Dolos needs the Rust package (crate) of the parser, which most parsers publish on [crates.io](https://crates.io) as `tree-sitter-<language>`.

::: tip
If the language you are looking for is not listed in either place, it might be that there is no parser available.
If that is the case, you can [contact us](/about/contact) and we will see if we can help.

It is possible to [create a new parser](https://tree-sitter.github.io/tree-sitter/creating-parsers), but this quickly becomes complicated.
:::

## Add the parser to Dolos

The parsers are part of the Rust code of Dolos in the [`engine` directory](https://github.com/dodona-edu/dolos/tree/main/engine) of the Dolos repository.
Clone the repository, and make these changes in `engine/`:

1. In `grammars/Cargo.toml`, add the crate of the parser as an optional dependency, add a feature `lang-<language>` that enables it, and add this feature to the `all-languages` feature.
2. In `grammars/src/lib.rs`, add the language to the `Language` enum and to `Language::ALL`, and give it its names, its file extensions and its parser.
3. In `lib/Cargo.toml`, add a feature `lang-<language>` that enables `tree-sitter-grammars/lang-<language>`, and add it to the `all-languages` feature.
4. Add a sample file of the language to the `samples/` directory at the root of the repository, and add it to the sample test in `lib/src/winnowing/tokenizer.rs`.

Then build Dolos and run it on your files:

```shell
cargo run -p dolos-cli -- run -l <language> path/to/files/
```

Run the tests with `cargo test --features all-languages`.
We are happy to receive the new language as a [pull request on GitHub](https://github.com/dodona-edu/dolos/pulls).
