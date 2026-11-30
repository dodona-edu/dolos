use crate::opts::ServerArgs;
use crate::views::csv::ReportDirectory;
use anyhow::{Context, Result, bail};
use axum::Router;
use std::path::{Path, PathBuf};
use tower_http::services::ServeDir;

/// Where the report is served, and whether to open a browser.
pub struct Server {
    pub host: String,
    pub port: u16,
    pub open_browser: bool,
}

impl From<ServerArgs> for Server {
    fn from(args: ServerArgs) -> Self {
        Self {
            host: args.host,
            port: args.port,
            open_browser: !args.no_open,
        }
    }
}

/// Return an error if this build has no web frontend.
pub fn require_web_frontend() -> Result<()> {
    if !cfg!(feature = "web") {
        bail!(
            "this build of dolos has no web frontend. Use a release build of Dolos, \
             or build dolos-cli with the cargo feature `web`, \
             for example with `cargo install dolos-cli --features web`"
        );
    }
    Ok(())
}

/// Serve the report that an earlier run wrote to `report_dir`, until the process is stopped.
///
/// # Errors
/// Fails when `report_dir` holds no report, or when the server cannot start.
pub fn serve_report(report_dir: PathBuf, server: &Server) -> Result<()> {
    let report_dir = ReportDirectory::open(report_dir)?;
    serve(report_dir.path(), server)
}

/// Serve `report_dir` until the process is stopped.
pub fn serve(report_dir: &Path, server: &Server) -> Result<()> {
    let router = build_router(report_dir);
    let runtime = tokio::runtime::Builder::new_current_thread()
        .enable_all()
        .build()?;

    runtime.block_on(async move {
        let address = format!("{}:{}", server.host, server.port);
        let listener = tokio::net::TcpListener::bind((server.host.as_str(), server.port))
            .await
            .with_context(|| format!("could not listen on {address}"))?;
        let url = format!("http://{address}");
        tracing::info!("Dolos is available on {url}");

        if server.open_browser {
            tracing::info!("opening the web page in your browser");
            // A browser that does not start is not fatal: the server is already usable.
            if let Err(e) = open::that_detached(&url) {
                tracing::warn!("could not open the browser: {e}");
            }
        }

        tracing::info!("press Ctrl-C to exit");
        axum::serve(listener, router).await?;
        Ok(())
    })
}

/// Route the report directory and the frontend.
fn build_router(report_dir: &Path) -> Router {
    // The frontend reads the report from `/data`.
    let router = Router::new().nest_service("/data", ServeDir::new(report_dir));
    // Every other path is a frontend file.
    #[cfg(feature = "web")]
    let router = router.fallback(super::frontend::file);
    router
}

#[cfg(test)]
mod tests {
    use super::*;
    use axum::body::Body;
    use axum::http::{Request, StatusCode};
    use tower::ServiceExt;

    /// The status code of a GET request on `path`.
    async fn status(router: &Router, path: &str) -> StatusCode {
        let request = Request::builder().uri(path).body(Body::empty()).unwrap();
        router.clone().oneshot(request).await.unwrap().status()
    }

    #[tokio::test]
    async fn router_serves_the_report() {
        let report_dir = tempfile::TempDir::new().unwrap();
        std::fs::write(report_dir.path().join("pairs.csv"), "id\n").unwrap();
        let router = build_router(report_dir.path());

        assert_eq!(status(&router, "/data/pairs.csv").await, StatusCode::OK);
    }

    #[cfg(feature = "web")]
    #[tokio::test]
    async fn router_serves_the_frontend_index_on_the_root() {
        let report_dir = tempfile::TempDir::new().unwrap();
        let router = build_router(report_dir.path());

        assert_eq!(status(&router, "/").await, StatusCode::OK);
    }

    #[tokio::test]
    async fn router_returns_not_found_for_unknown_paths() {
        let report_dir = tempfile::TempDir::new().unwrap();
        let router = build_router(report_dir.path());

        assert_eq!(
            status(&router, "/data/missing.csv").await,
            StatusCode::NOT_FOUND
        );
        assert_eq!(status(&router, "/missing").await, StatusCode::NOT_FOUND);
    }
}
