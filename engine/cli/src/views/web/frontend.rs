use axum::http::{StatusCode, Uri, header};
use axum::response::{IntoResponse, Response};
use rust_embed::RustEmbed;

/// The built web frontend in `web-dist/`, a copy of `web/dist` made by `copy-web-dist.sh`.
#[derive(RustEmbed)]
#[folder = "web-dist/"]
struct Frontend;

/// Respond with the frontend file at the path of `uri`. `/` serves `index.html`.
pub async fn file(uri: Uri) -> Response {
    let path = match uri.path().trim_start_matches('/') {
        "" => "index.html",
        path => path,
    };
    let Some(file) = Frontend::get(path) else {
        return StatusCode::NOT_FOUND.into_response();
    };
    (
        [(header::CONTENT_TYPE, file.metadata.mimetype())],
        file.data,
    )
        .into_response()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[tokio::test]
    async fn assets_have_the_mime_type_of_their_extension() {
        // The asset names contain a content hash, so look one up.
        let script = Frontend::iter()
            .find(|path| path.starts_with("assets/") && path.ends_with(".js"))
            .unwrap();
        let response = file(format!("/{script}").parse().unwrap()).await;
        assert_eq!(response.headers()[header::CONTENT_TYPE], "text/javascript");
    }
}
