use crate::opts::{OutputArgs, OutputFormat};
use crate::views::csv::{CsvView, ReportDirectory};
use crate::views::terminal::TerminalView;
use crate::views::web::WebView;
use anyhow::Result;
use dolos::Report;

/// Shows the results of an analysis.
pub trait View {
    /// Show the report. Blocks until the output is complete: the report is
    /// printed, the files are written, or the web server has stopped.
    fn show(&self, report: &Report) -> Result<()>;
}

/// Check the output options before the analysis starts.
///
/// # Errors
/// Fails when the output format writes a directory and `--output-destination` already exists.
pub fn check(args: &OutputArgs) -> Result<()> {
    match (&args.output_format, &args.output_destination) {
        (OutputFormat::Csv | OutputFormat::Html | OutputFormat::Web, Some(destination)) => {
            ReportDirectory::check_absent(destination)
        }
        _ => Ok(()),
    }
}

/// Show the report in the requested output format.
pub fn show(args: OutputArgs, report: &Report) -> Result<()> {
    match args.output_format {
        OutputFormat::Csv => CsvView::new(args.output_destination).show(report),
        OutputFormat::Terminal | OutputFormat::Console => TerminalView.show(report),
        OutputFormat::Html | OutputFormat::Web => WebView::new(
            args.output_destination,
            args.host,
            args.port,
            args.open_browser,
        )
        .show(report),
    }
}
