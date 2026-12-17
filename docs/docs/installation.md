# Installation

This page describes how you can install the Dolos CLI on your system.
As an alternative, you can also run the Dolos CLI from the [Docker image](./docker) we provide.

The Dolos CLI is a single program without dependencies.
It contains the parsers of all [supported languages](/about/languages) and the web app that shows the analysis results.

## Install with npm

Dolos is published on npm, the package manager of [Node.js](https://nodejs.org/en/).
You only need Node.js and `npm` to install Dolos, Dolos itself does not run on Node.js.
Use this command to check if Node.js is installed on your system:

```shell
npm --version
```

If this command reports an error (`npm: command not found`), [install Node.js](https://nodejs.org/en/download/) first, it comes with `npm`.

Use the following command to install Dolos with `npm`:

```shell
npm install -g @dodona/dolos
```

::: warning
The `@dodona/` prefix is required.
If you just try installing `dolos`, you will install another package that is not associated with this project.
:::

The `-g` flag installs Dolos globally, so the `dolos` command is available everywhere on your system.

The package contains a prebuilt program for these platforms:

- Linux x64 and arm64, with glibc or musl
- Windows x64 and arm64
- macOS x64 and arm64 (Apple silicon)

You should now be able to run Dolos.
Test this by running Dolos with the `--version` flag, which prints the version of Dolos:

```shell
dolos --version
```

## Build from source

You can also build Dolos yourself with a recent [Rust](https://www.rust-lang.org/tools/install) toolchain.
The source code is in the [`engine` directory](https://github.com/dodona-edu/dolos/tree/main/engine) of the Dolos repository, and its README describes how to build it.

A build of the CLI includes the web app only when you build it with the cargo feature `web`, which needs a build of the web app first.
Without this feature, `-f web` and `dolos serve` stop with an error, but all other commands work.

## Troubleshooting

If you encounter a problem, please [get in touch](/about/contact) or [open an issue on GitHub](https://github.com/dodona-edu/dolos/issues/new).

### This build of dolos has no web frontend

This error means that your build of Dolos does not include the web app.
This happens when you built Dolos from source without the cargo feature `web`.

**Solution:** Install Dolos with `npm` or use the [Docker image](./docker), both include the web app.
You can still use `-f csv` and the terminal output with this build.
