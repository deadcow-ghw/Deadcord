# Deadcord - regles Proguard pour le build release
# On conserve les classes liees à la WebView et aux composants Android
# references dynamiquement.

-keep class androidx.webkit.** { *; }
-keep class org.deadcow.deadcord.MainActivity { *; }
-keep class org.deadcow.deadcord.ExifStripper { *; }

-keep class android.webkit.WebView { *; }
-keep class android.webkit.WebViewClient { *; }
-keep class android.webkit.WebChromeClient { *; }
-keep class android.webkit.WebSettings { *; }

-dontwarn androidx.webkit.**
-dontwarn org.deadcow.deadcord.**
