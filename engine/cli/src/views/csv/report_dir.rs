use anyhow::{Context, Result, bail};
use dolos::Metadata;
use std::path::{Path, PathBuf};

/// The files that every report directory holds.
const REPORT_FILES: [&str; 3] = ["metadata.csv", "files.csv", "pairs.csv"];

/// A directory that holds the files of one report.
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
        if path.exists() {
            bail!(
                "directory '{}' already exists; choose another --output-destination",
                path.display()
            );
        }
        std::fs::create_dir_all(&path)
            .with_context(|| format!("could not create directory '{}'", path.display()))?;
        Ok(Self { path })
    }

    /// Open the report directory `path` that an earlier run wrote.
    ///
    /// # Errors
    /// Fails when `path` does not hold `metadata.csv`, `files.csv` and `pairs.csv`.
    pub fn open(path: PathBuf) -> Result<Self> {
        if let Some(missing) = REPORT_FILES.iter().find(|file| !path.join(file).is_file()) {
            bail!(
                "'{}' does not hold a Dolos report: {missing} is missing",
                path.display()
            );
        }
        Ok(Self { path })
    }

    pub fn path(&self) -> &Path {
        &self.path
    }

    /// The full path of `file_name` inside this directory.
    pub fn file(&self, file_name: &str) -> PathBuf {
        self.path.join(file_name)
    }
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

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn open_rejects_a_directory_without_pairs_csv() {
        let dir = tempfile::TempDir::new().unwrap();
        std::fs::write(dir.path().join("metadata.csv"), "").unwrap();
        std::fs::write(dir.path().join("files.csv"), "").unwrap();

        let error = ReportDirectory::open(dir.path().to_path_buf())
            .err()
            .unwrap();
        assert!(
            error.to_string().contains("pairs.csv is missing"),
            "{error}"
        );
    }
}
