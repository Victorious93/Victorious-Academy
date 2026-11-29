package framework.victorious.networking

import android.webkit.JavascriptInterface

/**
 * Victorious Framework: the only door from the course's JavaScript into native code.
 *
 * Exposed to the page as `window.AndroidCourse`. Every argument is untrusted: sizes and paths are
 * validated here and again by [Host] before anything touches storage or launches an intent.
 * Calls arrive on a WebView background thread, so [Host] implementations must hop to the main thread.
 */
class CourseBridge(private val host: Host) {

    interface Host {
        fun exportProgress(json: String)
        fun importProgress()
        fun importInventoryReport(requestId: Int)
        fun openEbook()
        fun openExternal(url: String)
        fun saveAsset(path: String)
        fun setTheme(light: Boolean)
    }

    @JavascriptInterface
    fun exportProgress(json: String) {
        if (json.length in 2..MAX_JSON_CHARS) host.exportProgress(json)
    }

    @JavascriptInterface
    fun importProgress() = host.importProgress()

    @JavascriptInterface
    fun importInventoryReport(requestId: Int) {
        if (requestId > 0) host.importInventoryReport(requestId)
    }

    @JavascriptInterface
    fun openEbook() = host.openEbook()

    @JavascriptInterface
    fun openExternal(url: String) {
        if (AssetPolicy.isSafeExternalUrl(url)) host.openExternal(url)
    }

    @JavascriptInterface
    fun saveAsset(path: String) {
        if (AssetPolicy.isDownloadable(path)) host.saveAsset(path)
    }

    /** Lets the web theme drive the system-bar icon colours. Anything other than "light" means dark. */
    @JavascriptInterface
    fun setTheme(theme: String) = host.setTheme(theme == "light")

    companion object {
        const val MAX_JSON_CHARS = 1_000_000
    }
}
