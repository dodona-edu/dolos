use crate::file::{File, FileInfo};
use std::collections::HashMap;
use std::fs;
use std::io::{Error, ErrorKind, Result};
use std::path::{Component, Path, PathBuf};
use tempfile::TempDir;
use tree_sitter_grammars::Language;

use super::{archive, resolve};

/// The files that a list of input paths points to, before they are read.
#[derive(Debug)]
pub struct Input {
    /// The name of the directory, the CSV file or the archive. `None` for
    /// separate files.
    pub name: Option<String>,
    base_dir: PathBuf,
    /// The canonical form of `base_dir` when the files must stay inside it.
    /// `None` for separate files.
    root: Option<PathBuf>,
    /// The paths relative to `base_dir`, with the `info.csv` data of each file.
    /// The paths are the display paths of the files.
    files: Vec<(PathBuf, FileInfo)>,
    /// The extracted archive. The extracted files exist as long as it lives.
    _extracted: Option<TempDir>,
}

impl Input {
    /// Find the files of `paths`. Accepted inputs:
    ///
    /// - **Several paths** or **one regular file** → each path is a file.
    /// - **One directory** → files collected recursively; `info.csv` is honored
    ///   when present at the top level.
    /// - **One CSV file** → file list read from the `filename` column.
    /// - **One archive** (`.zip`, `.tar`, `.tar.gz`, `.tgz`, `.tar.bz2`, `.tbz`,
    ///   `.tbz2`) → extracted to a temporary directory, then treated as a directory.
    pub fn open(paths: Vec<PathBuf>) -> Result<Self> {
        match paths.as_slice() {
            [] => Err(Error::new(ErrorKind::InvalidInput, "no input paths given")),
            [path] if path.is_dir() => {
                let (name, files) = resolve::from_directory(path)?;
                Self::new(Some(name), path, files, None).confined()
            }
            [path] if path.extension().is_some_and(|ext| ext == "csv") => {
                let (name, files) = resolve::from_csv(path)?;
                let base_dir = resolve::csv_dir(path);
                Self::new(Some(name), base_dir, files, None).confined()
            }
            [path] => match archive::try_extract(path)? {
                Some(extracted) => {
                    let dir = extracted.temp_dir.path().to_path_buf();
                    let (_, files) = resolve::from_directory(&dir)?;
                    Self::new(Some(extracted.name), dir, files, Some(extracted.temp_dir)).confined()
                }
                None => Ok(Self::new(None, "", resolve::from_files(paths)?, None)),
            },
            _ => Ok(Self::new(None, "", resolve::from_files(paths)?, None)),
        }
    }

    /// Strip `base_dir` from each of `files`. A file outside `base_dir` keeps its path.
    fn new(
        name: Option<String>,
        base_dir: impl Into<PathBuf>,
        files: Vec<(PathBuf, FileInfo)>,
        extracted: Option<TempDir>,
    ) -> Self {
        let base_dir = base_dir.into();
        let files = files
            .into_iter()
            .map(|(p, info)| (p.strip_prefix(&base_dir).unwrap_or(&p).to_path_buf(), info))
            .collect();
        Self { name, base_dir, root: None, files, _extracted: extracted }
    }

    /// Read only the files inside `base_dir`.
    fn confined(mut self) -> Result<Self> {
        self.root = Some(self.base_dir.canonicalize()?);
        Ok(self)
    }

    /// Return the path to read `relative_path` from.
    ///
    /// # Errors
    /// Fails for a confined input when the path is absolute, has a `..`
    /// component, cannot be resolved or resolves to a file outside `base_dir`.
    fn locate(&self, relative_path: &Path) -> Result<PathBuf> {
        let path = self.base_dir.join(relative_path);
        let Some(root) = &self.root else {
            return Ok(path);
        };
        let lexically_inside = relative_path
            .components()
            .all(|c| matches!(c, Component::Normal(_) | Component::CurDir));
        if !lexically_inside || !path.canonicalize()?.starts_with(root) {
            let message = "the path leads outside the input";
            return Err(Error::new(ErrorKind::PermissionDenied, message));
        }
        Ok(path)
    }

    /// Return `true` when the input has no files.
    pub fn is_empty(&self) -> bool {
        self.files.is_empty()
    }

    /// Detect the language that the most file extensions belong to.
    /// [`Language::Char`] counts only when no file belongs to another language.
    ///
    /// # Errors
    /// Fails when no file has a known extension, or when several languages share the highest count.
    pub fn detect_language(&self) -> Result<Language> {
        let mut counts: HashMap<Language, usize> = HashMap::new();
        for (path, _) in &self.files {
            for language in Language::from_path(path) {
                *counts.entry(language).or_default() += 1;
            }
        }
        if counts.len() > 1 {
            counts.remove(&Language::Char);
        }

        let Some(&max) = counts.values().max() else {
            return Err(Error::new(
                ErrorKind::InvalidInput,
                "could not detect the language: no file has a known extension; specify the language",
            ));
        };

        let mut winners: Vec<Language> = counts
            .into_iter()
            .filter(|&(_, count)| count == max)
            .map(|(language, _)| language)
            .collect();
        winners.sort();
        match winners[..] {
            [language] => Ok(language),
            _ => {
                let names: Vec<&str> = winners.into_iter().map(Language::name).collect();
                let files = if max == 1 { "file" } else { "files" };
                Err(Error::new(
                    ErrorKind::InvalidInput,
                    format!(
                        "could not detect the language: {} each match {max} {files}; specify the language",
                        names.join(" and ")
                    ),
                ))
            }
        }
    }

    /// Read the files of `language`, in order. Skip, with a warning, the files
    /// of another language, the files that cannot be read and, for a directory,
    /// a CSV file or an archive, the files outside it. `noun` names the files in
    /// the warnings, such as `template file`.
    pub fn read_files(mut self, language: Language, noun: &str) -> Vec<File> {
        let (kept, other_language): (Vec<_>, Vec<_>) = std::mem::take(&mut self.files)
            .into_iter()
            .partition(|(path, _)| language.matches(path));
        match other_language.len() {
            0 => {}
            1 => tracing::warn!("skipped 1 {noun} that is not {}", language.name()),
            count => tracing::warn!("skipped {count} {noun}s that are not {}", language.name()),
        }

        let mut files = Vec::new();
        for (relative_path, info) in kept {
            match self.locate(&relative_path).and_then(fs::read_to_string) {
                Ok(content) => files.push(File {
                    id: files.len(),
                    relative_path,
                    content,
                    info,
                    analysis_data: None,
                }),
                Err(e) => tracing::warn!("skipped {noun} '{}': {e}", relative_path.display()),
            }
        }
        files
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use rstest::rstest;

    fn input(paths: &[&str]) -> Input {
        let files = paths
            .iter()
            .map(|path| (PathBuf::from(path), FileInfo::default()))
            .collect();
        Input::new(None, "", files, None)
    }

    #[test]
    fn open_accepts_a_single_regular_file() {
        let input = Input::open(vec!["fixtures/sample1.js".into()]).unwrap();
        assert_eq!(input.name, None);
        let path = PathBuf::from("fixtures/sample1.js");
        assert_eq!(input.files, [(path, FileInfo::default())]);
    }

    #[test]
    fn open_rejects_a_missing_single_path() {
        let err = Input::open(vec!["does_not_exist.js".into()]).unwrap_err();
        assert_eq!(err.kind(), ErrorKind::NotFound);
    }

    #[rstest]
    #[case::cpp_with_headers(&["a.cpp", "b.cpp", "c.cpp", "d.cpp", "a.h", "b.h", "c.h"], Language::Cpp)]
    #[case::c_with_headers(&["a.c", "b.c", "a.h", "b.h", "c.h"], Language::C)]
    #[case::unknown_majority(&["a.py", "b.py", "x.csv", "y.csv", "z.csv"], Language::Python)]
    #[case::text_only(&["a.txt", "b.md"], Language::Char)]
    #[case::code_before_text(&["a.py", "README.md", "notes.txt", "b.md"], Language::Python)]
    #[case::no_extension(&["Makefile", "a.py"], Language::Python)]
    fn detect_language_picks_majority(#[case] paths: &[&str], #[case] expected: Language) {
        assert_eq!(input(paths).detect_language().unwrap(), expected);
    }

    #[test]
    fn detect_language_rejects_a_tie() {
        let err = input(&["a.h", "b.h", "c.h", "README.md"])
            .detect_language()
            .unwrap_err();
        assert!(err.to_string().contains("C and C++ each match"), "{err}");
    }

    #[test]
    fn detect_language_rejects_unknown_extensions() {
        let err = input(&["data.csv", "Makefile"])
            .detect_language()
            .unwrap_err();
        assert!(
            err.to_string().contains("no file has a known extension"),
            "{err}"
        );
    }

    #[test]
    fn read_files_keeps_the_files_of_the_language() {
        let files = input(&["fixtures/sample1.py", "fixtures/sample1.js", "README.md"])
            .read_files(Language::Javascript, "file");
        let paths: Vec<&Path> = files.iter().map(|f| f.relative_path.as_path()).collect();
        assert_eq!(paths, [Path::new("fixtures/sample1.js")]);
    }

    /// Create `outside.js` and the directory `input` with `a.js` next to it.
    fn input_next_to_outside_file() -> (tempfile::TempDir, PathBuf) {
        let tmp = tempfile::tempdir().unwrap();
        let dir = tmp.path().join("input");
        fs::create_dir(&dir).unwrap();
        fs::write(dir.join("a.js"), "let a = 1;").unwrap();
        fs::write(tmp.path().join("outside.js"), "let b = 2;").unwrap();
        (tmp, dir)
    }

    fn read_paths(input: Input) -> Vec<PathBuf> {
        input
            .read_files(Language::Javascript, "file")
            .into_iter()
            .map(|f| f.relative_path)
            .collect()
    }

    #[test]
    fn read_files_skips_info_csv_rows_outside_the_directory() {
        let (tmp, dir) = input_next_to_outside_file();
        let absolute = tmp.path().join("outside.js");
        let csv = format!("filename\na.js\n../outside.js\n{}\n", absolute.display());
        fs::write(dir.join("info.csv"), csv).unwrap();

        let input = Input::open(vec![dir]).unwrap();
        assert_eq!(read_paths(input), [PathBuf::from("a.js")]);
    }

    #[cfg(unix)]
    #[test]
    fn read_files_skips_a_symlink_to_a_file_outside_the_directory() {
        let (_tmp, dir) = input_next_to_outside_file();
        std::os::unix::fs::symlink("../outside.js", dir.join("link.js")).unwrap();

        let input = Input::open(vec![dir]).unwrap();
        assert_eq!(read_paths(input), [PathBuf::from("a.js")]);
    }
}
