use crate::error::context;
use crate::file::File;
use std::io::Result;
use std::path::PathBuf;
use tree_sitter_grammars::Language;

use super::Input;

/// The read template files in one language, whose fingerprints the analysis ignores.
pub struct Template {
    /// The files in input order.
    pub files: Vec<File>,
}

impl Template {
    /// Read the template from `paths` and keep only the files of `language`.
    /// Each path is opened on its own, in one of the forms that
    /// [`Input::open`] accepts for one path. The other files, and the files
    /// that cannot be read, are skipped with a warning.
    /// Without paths, the template is empty.
    ///
    /// # Errors
    /// Fails when one of the paths cannot be read.
    pub fn create(paths: Vec<PathBuf>, language: Language) -> Result<Self> {
        let mut files = Vec::new();
        for path in paths {
            let input =
                Input::open(vec![path]).map_err(|e| context(e, "could not read the template"))?;
            files.extend(input.read_files(language, "template file"));
        }
        Ok(Self { files })
    }
}
