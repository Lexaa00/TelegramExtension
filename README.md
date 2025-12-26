Telegram Stealth Photos Extension

A Chrome extension for Telegram Web that simulates “disappearing photos” by automatically removing outgoing images from the UI after a defined TTL.

Disappearing Photos for Telegram Web

Telegram Stealth Photos Extension

A Chrome extension for Telegram Web that simulates “disappearing photos” by automatically removing outgoing images from the UI after a defined TTL.

Disappearing Photos for Telegram Web

• Injects a script into the page context to access Telegram Web internals.

• Hooks into Telegram Web’s Webpack modules to discover upload/sending helpers.

• Sends images using Telegram Web’s internal upload helpers (reverse-engineering approach).

• Applies a timed UI expiration: outgoing images disappear after X seconds and are replaced with an “expired” placeholder.

Notes / Limitations

• The “TTL” behavior is implemented client-side (UI).

• In some cases, trying to send true server-side ttlSeconds can fail due to internal Telegram Web checks, which may prevent the message from reaching the server (so mobile won’t show it).

Installation

Make sure you have Google Chrome and developer mode enabled for extensions.

1. Clone the repository:
   git clone <your-repo-url>
   cd <your-repo-folder>
2. Load the extension in Chrome:
   • Open chrome://extensions
   • Enable Developer mode
   • Click Load unpacked
   • Select the project folder
3. Open Telegram Web and test:
   • Navigate to Telegram Web
   • The extension injects inject.js automatically
   • A test image can be configured to send after page load (optional)

How It Works (High-Level)
• content.js runs in the extension context and injects inject.js into the page.

• inject.js runs inside Telegram Web’s page context, hooks Webpack, and exposes helper functions.

• Communication between extension and injected script is done via window.postMessage.

• A MutationObserver tracks outgoing images and triggers the “expire” UI logic.

