use crate::config::{DolosConfig, FragmentSortBy, PairSortBy};
use crate::reader::Source;
use dolos_core::AnalysisOptions;
use jiff::Timestamp;
use std::path::PathBuf;
use tree_sitter_grammars::Language;

/// The settings of one analysis run, as [`Report::metadata`](crate::Report::metadata).
///
/// It holds the values of the [`DolosConfig`], completed with the values that
/// Dolos derives from the input.
#[derive(Debug, Clone, PartialEq)]
pub struct Metadata {
    /// The configured name, or the name of the input.
    pub report_name: String,
    /// The time at which [`Dolos::new`](crate::Dolos::new) ran.
    pub created_at: Timestamp,
    /// The order of the pairs.
    pub sort_by: PairSortBy,
    /// The order of the fragments of each pair.
    pub fragment_sort_by: FragmentSortBy,
    /// The number of tokens in a k-gram.
    pub kgram_length: usize,
    /// The winnowing window size, in k-grams.
    pub kgrams_in_window: usize,
    /// The configured or the detected language of the files.
    pub language: Language,
    pub include_comments: bool,
    /// Whether the pairs carry fragments. `true` when there are exactly 2
    /// files to analyze or when
    /// [`compare`](crate::DolosConfigBuilder::compare) is `true`.
    pub include_fragments: bool,
    /// Whether every file holds its [`AnalysisData`](crate::AnalysisData).
    pub include_analysis_data: bool,
    /// The minimum length of a match, in fingerprints.
    pub min_length_match: usize,
    /// The maximum number of files a fingerprint may occur in before Dolos
    /// ignores it: the lower of the count and the percentage limit, and at
    /// least 1. `None` when neither limit is set.
    pub max_fingerprint_file_count: Option<usize>,
    /// The template paths, as configured. Empty without a template.
    pub template: Vec<PathBuf>,
}

impl Metadata {
    /// Resolve the user-facing [`DolosConfig`] and the [`Source`] into the run metadata.
    pub(crate) fn from_config(config: &DolosConfig, source: &Source) -> Metadata {
        let file_count = source.files.len();
        let max_fingerprint_file_count = config.max_fingerprint_file_count(file_count);

        Metadata {
            report_name: config.name.clone().unwrap_or_else(|| source.name.clone()),
            created_at: Timestamp::now(),
            sort_by: config.sort_by,
            fragment_sort_by: config.fragment_sort_by,
            kgram_length: config.kgram_length,
            kgrams_in_window: config.kgrams_in_window,
            language: source.language,
            include_comments: config.include_comments,
            include_fragments: file_count == 2 || config.compare,
            include_analysis_data: config.include_analysis_data,
            min_length_match: config.min_length_match,
            max_fingerprint_file_count,
            template: config.template.clone(),
        }
    }

    /// The analysis options this run uses.
    pub(crate) fn analysis_options(&self) -> AnalysisOptions {
        AnalysisOptions {
            min_match_length: self.min_length_match,
            keep_matches: self.include_fragments,
        }
    }

    /// Return the metadata as `(property, value)` pairs, in the order of
    /// `metadata.csv`.
    ///
    /// The property names are in camelCase. The language is its
    /// [`id`](Language::id) and the orders are their names, such as
    /// [`PairSortBy::name`]. An absent optional value is `"null"`. The
    /// template is a JSON array with the last component of each template
    /// path, such as `["template.py"]`.
    ///
    /// # Examples
    ///
    /// ```
    /// # #[cfg(feature = "lang-javascript")]
    /// # fn main() -> std::io::Result<()> {
    /// # use dolos::{Dolos, DolosConfig};
    /// # use std::path::Path;
    /// # let fixtures = Path::new(env!("CARGO_MANIFEST_DIR")).join("fixtures");
    /// # let files = vec![fixtures.join("sample1.js"), fixtures.join("sample2.js")];
    /// let report = Dolos::new(files, DolosConfig::default())?.build_report();
    ///
    /// let properties = report.metadata.properties();
    /// assert_eq!(properties[0], ("reportName", "sample1.js-sample2.js".to_string()));
    /// # Ok(())
    /// # }
    /// # #[cfg(not(feature = "lang-javascript"))]
    /// # fn main() {}
    /// ```
    #[rustfmt::skip]
    pub fn properties(&self) -> [(&'static str, String); 13] {
        [
            ("reportName", self.report_name.clone()),
            ("createdAt", self.created_at.to_string()),
            ("language", self.language.id().to_string()),
            ("kgramLength", self.kgram_length.to_string()),
            ("kgramsInWindow", self.kgrams_in_window.to_string()),
            ("minLengthMatch", self.min_length_match.to_string()),
            ("includeComments", self.include_comments.to_string()),
            ("includeFragments", self.include_fragments.to_string()),
            ("includeAnalysisData", self.include_analysis_data.to_string()),
            ("maxFingerprintFileCount", optional(self.max_fingerprint_file_count.map(|v| v.to_string()))),
            ("sortBy", self.sort_by.name().to_string()),
            ("fragmentSortBy", self.fragment_sort_by.name().to_string()),
            ("template", json_file_names(&self.template)),
        ]
    }
}

/// Render the last component of each of `paths` as a JSON array of strings.
///
/// A path without a file name, such as `..`, stays as it is.
fn json_file_names(paths: &[PathBuf]) -> String {
    let names: Vec<_> = paths
        .iter()
        .map(|path| {
            path.file_name()
                .unwrap_or(path.as_os_str())
                .to_string_lossy()
        })
        .collect();
    serde_json::to_string(&names).expect("a list of strings always serializes")
}

/// Render an optional metadata field, returning `"null"` when absent.
fn optional(value: Option<String>) -> String {
    value.unwrap_or_else(|| "null".to_string())
}
