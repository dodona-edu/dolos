use crate::opts::{Command, Opts, OutputFormat};
use clap::Parser;
use dolos::Dolos;
use std::process::ExitCode;

mod logging;
mod opts;
mod views;

fn main() -> ExitCode {
    let opts = Opts::parse();
    logging::init(opts.verbosity.tracing_level_filter());

    match run(opts.command) {
        Ok(()) => ExitCode::SUCCESS,
        // The reader of the output stopped early, for example `head`.
        Err(e) if is_broken_pipe(&e) => ExitCode::SUCCESS,
        Err(e) => {
            tracing::error!("{e:#}");
            ExitCode::FAILURE
        }
    }
}

/// Run `command`.
fn run(command: Command) -> anyhow::Result<()> {
    match command {
        Command::Run { files, dolos_args, output_args } => {
            // Fail before the analysis, which can take long.
            if matches!(
                output_args.output_format,
                OutputFormat::Html | OutputFormat::Web
            ) {
                views::require_web_frontend()?;
            }
            let report = Dolos::new(files, dolos_args.try_into()?)?.build_report();
            views::show(output_args, &report)?;
        }
    }
    Ok(())
}

/// Return whether `error` comes from a write to a pipe that the reader closed.
fn is_broken_pipe(error: &anyhow::Error) -> bool {
    error.chain().any(|cause| {
        cause
            .downcast_ref::<std::io::Error>()
            .is_some_and(|e| e.kind() == std::io::ErrorKind::BrokenPipe)
    })
}
