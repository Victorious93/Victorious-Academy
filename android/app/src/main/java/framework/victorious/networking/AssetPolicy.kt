package framework.victorious.networking

import java.net.URI

/**
 * Victorious Framework: every decision about what the WebView may load or what the
 * JavaScript bridge may touch lives here, free of Android classes so it can be unit tested.
 */
object AssetPolicy {
    const val HOST = "appassets.androidplatform.net"
    const val ASSET_PREFIX = "/assets/"
    const val START_URL = "https://$HOST${ASSET_PREFIX}course/index.html"

    private const val MAX_PATH = 256
    private const val MAX_URL = 2048
    private val DOWNLOAD_DIRS = listOf("course/downloads/", "course/infographics/", "course/videos/")

    private val MIME = mapOf(
        "html" to "text/html",
        "js" to "text/javascript",
        "mjs" to "text/javascript", // ES modules are rejected unless served with a JavaScript MIME type
        "css" to "text/css",
        "json" to "application/json",
        "txt" to "text/plain",
        "vtt" to "text/vtt",
        "svg" to "image/svg+xml",
        "png" to "image/png",
        "mp4" to "video/mp4",
        "pdf" to "application/pdf",
        "epub" to "application/epub+zip",
        "zip" to "application/zip",
    )
    private val TEXT_TYPES = setOf("text/", "application/json", "image/svg+xml")

    fun mimeFor(path: String): String =
        MIME[path.substringAfterLast('.', "").lowercase()] ?: "application/octet-stream"

    fun isText(mime: String): Boolean = TEXT_TYPES.any { mime.startsWith(it) }

    /** Validate an asset path relative to the APK's assets folder. Only the `course/` tree is servable. */
    fun safeAssetPath(relative: String): String? {
        if (relative.isEmpty() || relative.length > MAX_PATH) return null
        if (relative.startsWith("/") || relative.any { it == '\\' || it == '\u0000' || it.isISOControl() }) return null
        val parts = relative.split('/')
        if (parts.any { it.isEmpty() || it == "." || it == ".." }) return null
        return if (parts.first() == "course") relative else null
    }

    /** Map a (percent-decoded) request path such as /assets/course/app.js to an asset path, or null if not allowed. */
    fun assetPathFor(urlPath: String): String? =
        if (urlPath.startsWith(ASSET_PREFIX)) safeAssetPath(urlPath.removePrefix(ASSET_PREFIX)) else null

    /** Paths the course may ask the user to save elsewhere. */
    fun isDownloadable(relative: String): Boolean {
        val safe = safeAssetPath(relative) ?: return false
        return DOWNLOAD_DIRS.any { safe.startsWith(it) }
    }

    /** Only plain web links may leave the app. */
    fun isSafeExternalUrl(url: String): Boolean {
        if (url.isEmpty() || url.length > MAX_URL || url.any { it.isWhitespace() || it.isISOControl() }) return false
        val uri = try { URI(url) } catch (_: Exception) { return false }
        return (uri.scheme == "https" || uri.scheme == "http") && !uri.host.isNullOrEmpty()
    }

    fun fileName(path: String): String = path.substringAfterLast('/')

    fun backupFileName(yyyymmdd: String): String = "Victorious-Networking-Progress-$yyyymmdd.json"

    /** Result of interpreting an HTTP `Range` header against a resource of known length. */
    sealed interface RangeResult {
        data object Full : RangeResult
        data object Unsatisfiable : RangeResult
        data class Partial(val start: Long, val end: Long) : RangeResult {
            val length: Long get() = end - start + 1
        }
    }

    /**
     * Parse a single `bytes=` range. Malformed or multi-range requests are ignored (served in full),
     * which RFC 9110 allows; a range entirely beyond the resource is unsatisfiable.
     */
    fun parseRange(header: String?, length: Long): RangeResult {
        if (header == null || length <= 0) return RangeResult.Full
        val spec = header.trim().removePrefixIgnoreCase("bytes=") ?: return RangeResult.Full
        if (',' in spec) return RangeResult.Full
        val dash = spec.indexOf('-')
        if (dash < 0) return RangeResult.Full
        val first = spec.substring(0, dash).trim()
        val last = spec.substring(dash + 1).trim()
        if (first.isEmpty()) { // suffix range: the final N bytes
            val n = last.toLongOrNull() ?: return RangeResult.Full
            if (n <= 0) return RangeResult.Unsatisfiable
            return RangeResult.Partial(maxOf(0L, length - n), length - 1)
        }
        val start = first.toLongOrNull()?.takeIf { it >= 0 } ?: return RangeResult.Full
        val end: Long? = if (last.isEmpty()) null else last.toLongOrNull() ?: return RangeResult.Full
        if (end != null && end < start) return RangeResult.Full // last < first is syntactically invalid: ignore the header
        if (start >= length) return RangeResult.Unsatisfiable
        return RangeResult.Partial(start, minOf(end ?: (length - 1), length - 1))
    }

    private fun String.removePrefixIgnoreCase(prefix: String): String? =
        if (startsWith(prefix, ignoreCase = true)) substring(prefix.length) else null
}
