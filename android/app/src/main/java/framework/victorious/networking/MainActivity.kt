package framework.victorious.networking

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.ContentResolver
import android.content.Intent
import android.content.res.Configuration
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.view.ViewGroup
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.WebSettingsCompat
import androidx.webkit.WebViewFeature
import org.json.JSONObject
import java.io.File
import java.io.ByteArrayInputStream
import java.io.FileNotFoundException
import java.io.IOException
import java.io.InputStream
import java.nio.ByteBuffer
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.concurrent.Executors

private const val MAX_INVENTORY_BYTES = 2 * 1024 * 1024

/**
 * Victorious Framework: hosts the offline course in a locked-down WebView.
 *
 * - All content is served from the APK's assets through [serve]; every other host is answered with 403,
 *   and the app declares no INTERNET permission, so it cannot reach the network at all.
 * - Links to the outside world open in the user's browser; nothing else may navigate the WebView.
 * - The page talks to native code only through [CourseBridge].
 */
class MainActivity : ComponentActivity(), CourseBridge.Host {

    private lateinit var root: FrameLayout
    private var webView: WebView? = null
    private val io = Executors.newSingleThreadExecutor()
    private val main = Handler(Looper.getMainLooper())

    private var pendingExport: String? = null
    private var pendingAsset: String? = null
    private data class InventoryRequest(val id: Int, val view: WebView)
    private var pendingInventory: InventoryRequest? = null

    private val exportLauncher = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        val uri = result.data?.data
        val json = pendingExport
        pendingExport = null
        if (result.resultCode == RESULT_OK && uri != null && json != null) {
            io.execute { report(R.string.backup_saved, R.string.backup_failed) { write(uri, json.toByteArray(Charsets.UTF_8)) } }
        }
    }

    private val assetLauncher = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        val uri = result.data?.data
        val path = pendingAsset
        pendingAsset = null
        if (result.resultCode == RESULT_OK && uri != null && path != null) {
            io.execute { report(R.string.file_saved, R.string.file_failed) { copyAssetTo(path, uri) } }
        }
    }

    private val importLauncher = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        val uri = result.data?.data
        if (result.resultCode == RESULT_OK && uri != null) io.execute { readBackup(uri) }
    }

    private val inventoryLauncher = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        val request = pendingInventory ?: return@registerForActivityResult
        pendingInventory = null
        when {
            uri == null -> deliverInventory(request, error = "cancelled")
            uri.scheme != ContentResolver.SCHEME_CONTENT -> deliverInventory(request, error = "read-failed")
            else -> io.execute { readInventory(uri, request) }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()
        super.onCreate(savedInstanceState)

        root = FrameLayout(this).apply { setBackgroundColor(getColor(R.color.window_bg)) }
        setContentView(root)
        ViewCompat.setOnApplyWindowInsetsListener(root) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
            val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
            view.setPadding(bars.left, bars.top, bars.right, maxOf(bars.bottom, ime.bottom))
            WindowInsetsCompat.CONSUMED
        }

        attachWebView(savedInstanceState)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                val view = webView
                if (view != null && view.canGoBack()) {
                    view.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })
    }

    override fun onPause() {
        webView?.evaluateJavascript("window.VictoriousAndroid && window.VictoriousAndroid.pauseVideos()", null)
        super.onPause()
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView?.saveState(outState)
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        webView?.let(::applyTextScale)
    }

    override fun onDestroy() {
        webView?.let { root.removeView(it); it.destroy() }
        webView = null
        io.shutdown()
        super.onDestroy()
    }

    // ---- WebView -------------------------------------------------------------------------------

    private fun attachWebView(state: Bundle?) {
        val view = WebView(this)
        configure(view)
        root.addView(view, ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
        webView = view
        if (state == null || view.restoreState(state) == null) view.loadUrl(AssetPolicy.START_URL)
    }

    @SuppressLint("SetJavaScriptEnabled") // The course is a local web app; the page is confined by CSP and navigation rules.
    private fun configure(view: WebView) {
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG)
        view.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true          // progress is stored in localStorage
            allowFileAccess = false
            allowContentAccess = false
            mixedContentMode = android.webkit.WebSettings.MIXED_CONTENT_NEVER_ALLOW
            mediaPlaybackRequiresUserGesture = true
            setSupportZoom(false)
            setGeolocationEnabled(false)
        }
        // The course implements its own dark and dim themes; do not let the WebView re-colour them.
        if (WebViewFeature.isFeatureSupported(WebViewFeature.ALGORITHMIC_DARKENING)) {
            WebSettingsCompat.setAlgorithmicDarkeningAllowed(view.settings, false)
        }
        applyTextScale(view)
        view.setBackgroundColor(Color.TRANSPARENT)
        view.addJavascriptInterface(CourseBridge(this), "AndroidCourse")
        view.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse = serve(request)

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                if (uri.scheme == "https" && uri.host == AssetPolicy.HOST) return false
                if (AssetPolicy.isSafeExternalUrl(uri.toString())) openExternal(uri.toString())
                return true
            }

            override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                // The renderer crashed or was killed for memory: replace the WebView instead of crashing the app.
                root.removeView(view)
                view.destroy()
                webView = null
                attachWebView(null)
                return true
            }
        }
    }

    /** Follow the system font-size setting, which WebView does not do on its own. */
    private fun applyTextScale(view: WebView) {
        view.settings.textZoom = (resources.configuration.fontScale * 100).toInt().coerceIn(80, 200)
    }

    // ---- Serving the bundled course -----------------------------------------------------------

    private fun serve(request: WebResourceRequest): WebResourceResponse {
        val uri = request.url
        if (uri.host != AssetPolicy.HOST) return status(403, "Forbidden")
        if (request.method != "GET" && request.method != "HEAD") return status(405, "Method Not Allowed")
        val asset = AssetPolicy.assetPathFor(uri.path.orEmpty()) ?: return status(404, "Not Found")
        val range = request.requestHeaders.entries.firstOrNull { it.key.equals("Range", ignoreCase = true) }?.value
        return try {
            respond(asset, range, head = request.method == "HEAD")
        } catch (_: FileNotFoundException) {
            status(404, "Not Found")
        } catch (_: IOException) {
            status(500, "Internal Server Error")
        }
    }

    private fun respond(asset: String, rangeHeader: String?, head: Boolean): WebResourceResponse {
        val mime = AssetPolicy.mimeFor(asset)
        val encoding = if (AssetPolicy.isText(mime)) "utf-8" else null
        val baseHeaders = mutableMapOf("Accept-Ranges" to "bytes", "X-Content-Type-Options" to "nosniff")

        // Uncompressed assets (video) can be opened as file descriptors, which allows byte-range reads.
        val fd = try { assets.openFd(asset) } catch (_: FileNotFoundException) { null }
        if (fd == null) {
            val stream: InputStream = if (head) empty() else assets.open(asset, android.content.res.AssetManager.ACCESS_STREAMING)
            return WebResourceResponse(mime, encoding, 200, "OK", baseHeaders, stream)
        }

        val length = fd.length
        return when (val range = AssetPolicy.parseRange(rangeHeader, length)) {
            AssetPolicy.RangeResult.Unsatisfiable -> {
                fd.close()
                WebResourceResponse(mime, encoding, 416, "Range Not Satisfiable", baseHeaders + ("Content-Range" to "bytes */$length"), empty())
            }
            is AssetPolicy.RangeResult.Partial -> {
                val stream = fd.createInputStream()
                skipFully(stream, range.start)
                val headers = baseHeaders + mapOf("Content-Length" to range.length.toString(), "Content-Range" to "bytes ${range.start}-${range.end}/$length")
                WebResourceResponse(mime, encoding, 206, "Partial Content", headers, if (head) empty().also { fd.close() } else LimitedInputStream(stream, range.length))
            }
            AssetPolicy.RangeResult.Full -> {
                val headers = baseHeaders + ("Content-Length" to length.toString())
                WebResourceResponse(mime, encoding, 200, "OK", headers, if (head) empty().also { fd.close() } else fd.createInputStream())
            }
        }
    }

    private fun empty(): InputStream = ByteArrayInputStream(ByteArray(0))

    private fun skipFully(stream: InputStream, count: Long) {
        var left = count
        while (left > 0) {
            val skipped = stream.skip(left)
            if (skipped <= 0) throw IOException("Could not seek within asset")
            left -= skipped
        }
    }

    private fun status(code: Int, reason: String) =
        WebResourceResponse("text/plain", "utf-8", code, reason, emptyMap(), empty())

    // ---- CourseBridge.Host ---------------------------------------------------------------------

    override fun exportProgress(json: String) = runOnUiThread {
        pendingExport = json
        val stamp = SimpleDateFormat("yyyyMMdd", Locale.US).format(Date())
        exportLauncher.launch(
            Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType("application/json")
                .putExtra(Intent.EXTRA_TITLE, AssetPolicy.backupFileName(stamp)),
        )
    }

    override fun importProgress() = runOnUiThread {
        importLauncher.launch(
            Intent(Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType("*/*")
                .putExtra(Intent.EXTRA_MIME_TYPES, arrayOf("application/json", "text/plain", "application/octet-stream")),
        )
    }

    override fun importInventoryReport(requestId: Int) = runOnUiThread {
        val view = webView ?: return@runOnUiThread
        val request = InventoryRequest(requestId, view)
        if (view.url != "${AssetPolicy.START_URL}#inventory" || pendingInventory != null) {
            deliverInventory(request, error = "picker-unavailable")
            return@runOnUiThread
        }
        pendingInventory = request
        try {
            inventoryLauncher.launch(arrayOf("application/xml", "text/xml", "text/plain", "application/octet-stream"))
        } catch (_: ActivityNotFoundException) {
            pendingInventory = null
            deliverInventory(request, error = "picker-unavailable")
        }
    }

    override fun saveAsset(path: String) = runOnUiThread {
        if (!AssetPolicy.isDownloadable(path)) return@runOnUiThread
        pendingAsset = path
        assetLauncher.launch(
            Intent(Intent.ACTION_CREATE_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType(AssetPolicy.mimeFor(path))
                .putExtra(Intent.EXTRA_TITLE, AssetPolicy.fileName(path)),
        )
    }

    override fun openExternal(url: String) = runOnUiThread {
        if (!AssetPolicy.isSafeExternalUrl(url)) return@runOnUiThread
        try {
            startActivity(Intent(Intent.ACTION_VIEW, Uri.parse(url)).addCategory(Intent.CATEGORY_BROWSABLE))
        } catch (_: ActivityNotFoundException) {
            toast(R.string.no_browser)
        }
    }

    override fun openEbook() {
        io.execute {
            try {
                val name = "Victorious-Networking-Course.pdf"
                val dir = File(cacheDir, "shared").apply { mkdirs() }
                val target = File(dir, name)
                assets.open("course/downloads/$name").use { input -> target.outputStream().use { input.copyTo(it) } }
                val uri = FileProvider.getUriForFile(this, "$packageName.files", target)
                val view = Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/pdf").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                runOnUiThread {
                    try { startActivity(view) } catch (_: ActivityNotFoundException) { toast(R.string.no_pdf_reader) }
                }
            } catch (_: IOException) {
                runOnUiThread { toast(R.string.file_failed) }
            }
        }
    }

    override fun setTheme(dim: Boolean) = runOnUiThread {
        // Both themes are dark, so the system-bar icons are always light-on-dark.
        WindowCompat.getInsetsController(window, root).apply {
            isAppearanceLightStatusBars = false
            isAppearanceLightNavigationBars = false
        }
        root.setBackgroundColor(if (dim) 0xFF151C2E.toInt() else 0xFF0B0F1A.toInt())
    }

    // ---- File helpers (run on the io thread) --------------------------------------------------

    private fun write(uri: Uri, bytes: ByteArray) {
        contentResolver.openOutputStream(uri, "wt")?.use { it.write(bytes) } ?: throw IOException("No output stream")
    }

    private fun copyAssetTo(path: String, uri: Uri) {
        assets.open(path).use { input ->
            contentResolver.openOutputStream(uri, "wt")?.use { input.copyTo(it) } ?: throw IOException("No output stream")
        }
    }

    private fun readBackup(uri: Uri) {
        try {
            val bytes = readDocument(uri, CourseBridge.MAX_JSON_CHARS)
            if (bytes == null) {
                main.post { toast(R.string.backup_too_large) }
                return
            }
            val literal = JSONObject.quote(String(bytes, Charsets.UTF_8))
            main.post { webView?.evaluateJavascript("window.VictoriousAndroid&&window.VictoriousAndroid.importProgress($literal)", null) }
        } catch (_: IOException) {
            main.post { toast(R.string.backup_failed) }
        }
    }

    private fun readInventory(uri: Uri, request: InventoryRequest) {
        val (text, error) = try {
            val bytes = readDocument(uri, MAX_INVENTORY_BYTES)
            if (bytes == null) {
                null to "too-large"
            } else {
                Charsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes)).toString() to null
            }
        } catch (_: IOException) {
            null to "read-failed"
        } catch (_: SecurityException) {
            null to "read-failed"
        }
        main.post { deliverInventory(request, text, error) }
    }

    private fun deliverInventory(request: InventoryRequest, text: String? = null, error: String? = null) {
        if (webView !== request.view) return
        val xml = text?.let(JSONObject::quote) ?: "null"
        val status = error?.let(JSONObject::quote) ?: "null"
        request.view.evaluateJavascript(
            "window.VictoriousAndroid && window.VictoriousAndroid.receiveInventoryReport(${request.id}, $xml, $status)",
            null,
        )
    }

    private fun readDocument(uri: Uri, limit: Int): ByteArray? {
        val input = contentResolver.openInputStream(uri) ?: throw IOException("No input stream")
        return input.use { stream ->
            val buffer = ByteArray(limit + 1)
            var total = 0
            while (total < buffer.size) {
                val n = stream.read(buffer, total, buffer.size - total)
                if (n < 0) break
                total += n
            }
            if (total > limit) null else buffer.copyOf(total)
        }
    }

    private fun report(success: Int, failure: Int, block: () -> Unit) {
        val message = try { block(); success } catch (_: IOException) { failure } catch (_: SecurityException) { failure }
        main.post { toast(message) }
    }

    private fun toast(message: Int) = Toast.makeText(this, message, Toast.LENGTH_LONG).show()
}
