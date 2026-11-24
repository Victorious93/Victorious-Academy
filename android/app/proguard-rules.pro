# Victorious Framework: keep the JavaScript bridge methods that the course calls by name.
-keepattributes JavascriptInterface
-keepclassmembers class framework.victorious.networking.CourseBridge {
    @android.webkit.JavascriptInterface <methods>;
}
