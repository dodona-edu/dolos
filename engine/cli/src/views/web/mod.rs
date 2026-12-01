#[cfg(feature = "web")]
mod frontend;
mod server;
mod view;

pub use server::{require_web_frontend, serve_report};
pub use view::WebView;
