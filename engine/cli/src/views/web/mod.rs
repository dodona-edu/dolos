#[cfg(feature = "web")]
mod frontend;
mod server;
mod view;

pub use server::require_web_frontend;
pub use view::WebView;
