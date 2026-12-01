package org.deadcow.deadcord

import android.app.AlertDialog
import android.content.Context
import android.content.Intent
import android.content.SharedPreferences
import android.graphics.Color
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.webkit.CookieManager
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.ImageButton
import android.widget.LinearLayout
import android.widget.PopupMenu
import android.widget.ProgressBar
import android.widget.TextView
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.webkit.ProxyConfig
import androidx.webkit.ProxyController
import androidx.webkit.WebViewFeature
import java.io.ByteArrayInputStream
import java.net.InetSocketAddress
import java.net.Socket
import java.util.concurrent.Executors

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private lateinit var progressBar: ProgressBar
    private lateinit var tvTorBadge: TextView
    private lateinit var btnMenu: ImageButton
    private lateinit var topBar: LinearLayout
    private lateinit var torWarningBanner: LinearLayout
    private lateinit var btnLaunchOrbot: Button
    private lateinit var btnRetryTor: Button
    private lateinit var btnDirectMode: Button

    private lateinit var prefs: SharedPreferences
    private val executor = Executors.newSingleThreadExecutor()

    private var fileUploadCallback: ValueCallback<Array<Uri>>? = null
    private val filePickerLauncher = registerForActivityResult(ActivityResultContracts.GetMultipleContents()) { uris ->
        if (uris != null && uris.isNotEmpty()) {
            executor.execute {
                val cleanedUris = uris.map { ExifStripper.cleanImageUri(this, it) }.toTypedArray()
                runOnUiThread {
                    fileUploadCallback?.onReceiveValue(cleanedUris)
                    fileUploadCallback = null
                }
            }
        } else {
            fileUploadCallback?.onReceiveValue(null)
            fileUploadCallback = null
        }
    }

    private var torEnabled: Boolean
        get() = prefs.getBoolean("tor_enabled", true)
        set(value) = prefs.edit().putBoolean("tor_enabled", value).apply()

    private var torPort: Int
        get() = prefs.getInt("tor_port", 9050)
        set(value) = prefs.edit().putInt("tor_port", value).apply()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        setContentView(R.layout.activity_main)

        prefs = getSharedPreferences("deadcord_prefs", Context.MODE_PRIVATE)

        webView = findViewById(R.id.webView)
        progressBar = findViewById(R.id.progressBar)
        tvTorBadge = findViewById(R.id.tvTorBadge)
        btnMenu = findViewById(R.id.btnMenu)
        topBar = findViewById(R.id.topBar)
        torWarningBanner = findViewById(R.id.torWarningBanner)
        btnLaunchOrbot = findViewById(R.id.btnLaunchOrbot)
        btnRetryTor = findViewById(R.id.btnRetryTor)
        btnDirectMode = findViewById(R.id.btnDirectMode)

        applyWindowInsets()

        setupWebView()
        setupListeners()
        applyProxyAndCheckTor()
    }

    private fun applyWindowInsets() {
        val root = findViewById<View>(R.id.rootLayout)
        ViewCompat.setOnApplyWindowInsetsListener(root) { view, insets ->
            val bars = insets.getInsets(
                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()
            )
            // La top bar absorbe l'encoche + la barre d'état, la racine absorbe la barre de navigation
            topBar.setPadding(
                topBar.paddingLeft,
                bars.top,
                topBar.paddingRight,
                topBar.paddingBottom
            )
            view.setPadding(bars.left, 0, bars.right, bars.bottom)
            insets
        }
        ViewCompat.requestApplyInsets(findViewById(R.id.rootLayout))
    }

    private fun setupWebView() {
        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.databaseEnabled = true
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.allowFileAccess = false
        settings.allowContentAccess = true
        settings.mediaPlaybackRequiresUserGesture = false
        settings.cacheMode = WebSettings.LOAD_DEFAULT

        // User-Agent standard Chrome Mobile pour eviter toute detection d'anomalie
        val chromeUserAgent = "Mozilla/5.0 (Linux; Android 14; Mobile) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
        settings.userAgentString = chromeUserAgent

        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView?, request: WebResourceRequest?): WebResourceResponse? {
                val url = request?.url?.toString()?.lowercase() ?: return null

                // Blocage des trackers et de la telemetrie Discord science
                val isTelemetry = (url.contains("discord.com/api/v") || url.contains("discordapp.com/api/v")) &&
                        (url.contains("/science") || url.contains("/track") || url.contains("/metrics"))

                val isTracker = url.contains("sentry.io") ||
                        url.contains("google-analytics.com") ||
                        url.contains("amplitude.com") ||
                        url.contains("braze.com")

                if (isTelemetry || isTracker) {
                    // Reponse 200 vide pour ne pas declencher d'exception ressource
                    return WebResourceResponse(
                        "application/json",
                        "UTF-8",
                        200,
                        "OK",
                        mapOf("Content-Type" to "application/json"),
                        ByteArrayInputStream("{}".toByteArray())
                    )
                }

                return super.shouldInterceptRequest(view, request)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                super.onPageFinished(view, url)
                progressBar.visibility = View.GONE
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                if (newProgress < 100) {
                    progressBar.visibility = View.VISIBLE
                    progressBar.progress = newProgress
                } else {
                    progressBar.visibility = View.GONE
                }
            }

            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                fileUploadCallback?.onReceiveValue(null)
                fileUploadCallback = filePathCallback
                filePickerLauncher.launch("image/*")
                return true
            }
        }
    }

    private fun setupListeners() {
        btnMenu.setOnClickListener { v ->
            val popup = PopupMenu(this, v)
            popup.menu.add(if (torEnabled) "Désactiver Tor (Mode Direct)" else "Activer Tor (Port $torPort)")
            popup.menu.add("Changer Port Tor (9050 / 9150)")
            popup.menu.add("Lancer Orbot")
            popup.menu.add("Purger la session (Cookies & Cache)")
            popup.menu.add("Recharger")

            popup.setOnMenuItemClickListener { item ->
                when (item.title) {
                    "Désactiver Tor (Mode Direct)" -> {
                        torEnabled = false
                        applyProxyAndCheckTor()
                    }
                    "Activer Tor (Port $torPort)" -> {
                        torEnabled = true
                        applyProxyAndCheckTor()
                    }
                    "Changer Port Tor (9050 / 9150)" -> {
                        torPort = if (torPort == 9050) 9150 else 9050
                        applyProxyAndCheckTor()
                    }
                    "Lancer Orbot" -> openOrbot()
                    "Purger la session (Cookies & Cache)" -> purgeSession()
                    "Recharger" -> webView.reload()
                }
                true
            }
            popup.show()
        }

        btnLaunchOrbot.setOnClickListener { openOrbot() }
        btnRetryTor.setOnClickListener { applyProxyAndCheckTor() }
        btnDirectMode.setOnClickListener {
            torEnabled = false
            applyProxyAndCheckTor()
        }
    }

    private fun applyProxyAndCheckTor() {
        if (!torEnabled) {
            updateBadge("MODE DIRECT", Color.parseColor("#FAA81A"))
            torWarningBanner.visibility = View.GONE
            clearProxy()
            loadDiscord()
            return
        }

        updateBadge("CONNEXION TOR...", Color.parseColor("#FAA81A"))

        executor.execute {
            val port = torPort
            val torOpen = probeSocket("127.0.0.1", port, 2000)

            runOnUiThread {
                if (torOpen) {
                    updateBadge("TOR ACTIF [$port]", Color.parseColor("#3BA55D"))
                    torWarningBanner.visibility = View.GONE
                    setSocksProxy("127.0.0.1", port)
                    loadDiscord()
                } else {
                    updateBadge("TOR DECONNECTE", Color.parseColor("#ED4245"))
                    torWarningBanner.visibility = View.VISIBLE
                    // Mode Fail-Closed : on stop tout chargement tant que Tor n'est pas pret
                    webView.stopLoading()
                }
            }
        }
    }

    private fun setSocksProxy(host: String, port: Int) {
        if (WebViewFeature.isFeatureSupported(WebViewFeature.PROXY_OVERRIDE)) {
            val proxyConfig = ProxyConfig.Builder()
                .addProxyRule("socks://$host:$port")
                .addBypassRule("<-loopback>")
                .build()

            ProxyController.getInstance().setProxyOverride(
                proxyConfig,
                ContextCompat.getMainExecutor(this)
            ) {}
        }
    }

    private fun clearProxy() {
        if (WebViewFeature.isFeatureSupported(WebViewFeature.PROXY_OVERRIDE)) {
            ProxyController.getInstance().clearProxyOverride(
                ContextCompat.getMainExecutor(this)
            ) {}
        }
    }

    private fun loadDiscord() {
        if (webView.url.isNullOrEmpty() || webView.url == "about:blank") {
            webView.loadUrl("https://discord.com/app")
        } else {
            webView.reload()
        }
    }

    private fun purgeSession() {
        AlertDialog.Builder(this)
            .setTitle("Purger la session")
            .setMessage("Voulez-vous supprimer tous les cookies, tokens et le cache local ?")
            .setPositiveButton("Purger") { _, _ ->
                CookieManager.getInstance().removeAllCookies(null)
                CookieManager.getInstance().flush()
                webView.clearCache(true)
                webView.clearHistory()
                webView.loadUrl("https://discord.com/app")
            }
            .setNegativeButton("Annuler", null)
            .show()
    }

    private fun openOrbot() {
        try {
            val intent = packageManager.getLaunchIntentForPackage("org.torproject.android")
            if (intent != null) {
                startActivity(intent)
            } else {
                val marketIntent = Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=org.torproject.android"))
                startActivity(marketIntent)
            }
        } catch (_: Exception) {
            val webIntent = Intent(Intent.ACTION_VIEW, Uri.parse("https://f-droid.org/packages/org.torproject.android/"))
            startActivity(webIntent)
        }
    }

    private fun updateBadge(text: String, color: Int) {
        tvTorBadge.text = text
        tvTorBadge.setTextColor(color)
    }

    private fun probeSocket(host: String, port: Int, timeoutMs: Int): Boolean {
        return try {
            Socket().use { socket ->
                socket.connect(InetSocketAddress(host, port), timeoutMs)
                true
            }
        } catch (_: Exception) {
            false
        }
    }

    override fun onBackPressed() {
        if (webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }
}
