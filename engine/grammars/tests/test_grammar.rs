use rstest::rstest;
use std::path::Path;
use tree_sitter_grammars::Language;

#[rstest]
#[case::bash("sh", Language::Bash)]
#[case::c("c", Language::C)]
#[case::char_txt("txt", Language::Char)]
#[case::char_md("md", Language::Char)]
#[case::cpp("cpp", Language::Cpp)]
#[case::csharp("cs", Language::CSharp)]
#[case::dart("dart", Language::Dart)]
#[case::elixir("ex", Language::Elixir)]
#[case::elm("elm", Language::Elm)]
#[case::go("go", Language::Go)]
#[case::groovy("groovy", Language::Groovy)]
#[case::haskell("hs", Language::Haskell)]
#[case::java("java", Language::Java)]
#[case::javascript("js", Language::Javascript)]
#[case::julia("jl", Language::Julia)]
#[case::kotlin("kt", Language::Kotlin)]
#[case::lua("lua", Language::Lua)]
#[case::modelica("mo", Language::Modelica)]
#[case::ocaml("ml", Language::Ocaml)]
#[case::perl("pl", Language::Perl)]
#[case::php("php", Language::Php)]
#[case::python("py", Language::Python)]
#[case::r("r", Language::R)]
#[case::ruby("rb", Language::Ruby)]
#[case::rust("rs", Language::Rust)]
#[case::scala("scala", Language::Scala)]
#[case::sql("sql", Language::Sql)]
#[case::swift("swift", Language::Swift)]
#[case::typescript("ts", Language::Typescript)]
#[case::tsx("tsx", Language::Tsx)]
#[case::verilog("v", Language::Verilog)]
fn from_path_resolves_the_extension(#[case] ext: &str, #[case] lang: Language) {
    let path = Path::new("file").with_extension(ext);

    assert_eq!(Language::from_path(&path), vec![lang]);
}

#[test]
fn from_path_ignores_an_unknown_extension() {
    assert!(Language::from_path(Path::new("file.xyz")).is_empty());
}

#[test]
fn from_name_ignores_an_unknown_name() {
    assert_eq!(Language::from_name("unknown"), None);
}

#[test]
fn from_path_ignores_case() {
    assert_eq!(
        Language::from_path(Path::new("Main.PY")),
        vec![Language::Python]
    );
}

#[test]
fn from_name_ignores_case() {
    assert_eq!(Language::from_name("PYTHON"), Some(Language::Python));
}

#[test]
fn from_name_accepts_aliases() {
    assert_eq!(Language::from_name("golang"), Some(Language::Go));
    assert_eq!(Language::from_name("js"), Some(Language::Javascript));
    assert_eq!(Language::from_name("ts"), Some(Language::Typescript));
    assert_eq!(Language::from_name("py"), Some(Language::Python));
    assert_eq!(Language::from_name("shell"), Some(Language::Bash));
    assert_eq!(Language::from_name("sh"), Some(Language::Bash));
    assert_eq!(Language::from_name("c#"), Some(Language::CSharp));
    assert_eq!(Language::from_name("c++"), Some(Language::Cpp));
}

#[test]
fn every_language_but_char_has_a_grammar() {
    for &lang in Language::ALL {
        assert_eq!(
            lang.tree_sitter_language().is_some(),
            lang != Language::Char,
            "{lang:?}"
        );
    }
}

#[test]
fn from_name_accepts_the_id() {
    for &lang in Language::ALL {
        assert_eq!(Language::from_name(lang.id()), Some(lang));
    }
}

#[test]
fn from_name_accepts_the_debug_name() {
    for &lang in Language::ALL {
        assert_eq!(Language::from_name(&format!("{lang:?}")), Some(lang));
    }
}

#[test]
fn h_extension_maps_to_c_and_cpp() {
    assert_eq!(
        Language::from_path(Path::new("LIB.H")),
        vec![Language::C, Language::Cpp]
    );
    assert!(Language::Cpp.matches(Path::new("lib.h")));
}

#[test]
fn path_without_extension_matches_nothing() {
    assert!(Language::from_path(Path::new("Makefile")).is_empty());
    assert!(Language::from_path(Path::new(".gitignore")).is_empty());
    assert!(!Language::Python.matches(Path::new("Makefile")));
}
