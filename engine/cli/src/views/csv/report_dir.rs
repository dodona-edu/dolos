use anyhow::{Context, Result, anyhow};
use dolos::Metadata;
use std::io::ErrorKind;
use std::path::{Path, PathBuf};

/// A created, empty directory that holds the files of one report.
pub struct ReportDirectory {
    path: PathBuf,
}

impl ReportDirectory {
    /// Create the report directory.
    ///
    /// Uses `destination` when given, and an auto-named
    /// `dolos-report-<timestamp>-<name>` directory in the current directory
    /// otherwise.
    ///
    /// # Errors
    /// Fails when the directory already exists or cannot be created.
    pub fn create(destination: Option<PathBuf>, metadata: &Metadata) -> Result<Self> {
        let path = destination.unwrap_or_else(|| PathBuf::from(default_name(metadata)));
        if let Some(parent) = path.parent() {
            std::fs::create_dir_all(parent)
                .with_context(|| format!("could not create directory '{}'", parent.display()))?;
        }
        match std::fs::create_dir(&path) {
            Ok(()) => Ok(Self { path }),
            Err(e) if e.kind() == ErrorKind::AlreadyExists => Err(already_exists(&path)),
            Err(e) => {
                Err(e).with_context(|| format!("could not create directory '{}'", path.display()))
            }
        }
    }

    /// Return an error if `path` already exists.
    ///
    /// [`ReportDirectory::create`] checks this again when it creates the directory.
    pub fn check_absent(path: &Path) -> Result<()> {
        if path.exists() {
            return Err(already_exists(path));
        }
        Ok(())
    }

    pub fn path(&self) -> &Path {
        &self.path
    }

    /// The full path of `file_name` inside this directory.
    pub fn file(&self, file_name: &str) -> PathBuf {
        self.path.join(file_name)
    }
}

/// The error for a report directory that already exists.
fn already_exists(path: &Path) -> anyhow::Error {
    anyhow!(
        "directory '{}' already exists; choose another --output-destination",
        path.display()
    )
}

/// Build the default directory name for a report.
fn default_name(metadata: &Metadata) -> String {
    format!(
        "dolos-report-{}-{}",
        metadata.created_at.strftime("%Y%m%dT%H%M%S%3fZ"),
        sanitize_name(&metadata.report_name),
    )
}

/// Sanitize a report name for use in a directory name: spaces become dashes and
/// any character that is not ASCII alphanumeric or `-` is dropped.
fn sanitize_name(name: &str) -> String {
    name.chars()
        .map(|c| if c == ' ' { '-' } else { c })
        .filter(|c| c.is_ascii_alphanumeric() || *c == '-')
        .collect()
}
