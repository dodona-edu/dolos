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
        Command::Serve { report_dir, server_args } => {
            views::require_web_frontend()?;
            views::serve_report(report_dir, &server_args.into())?;
        }
    }
    Ok(())
}
