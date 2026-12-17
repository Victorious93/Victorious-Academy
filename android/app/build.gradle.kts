import org.jetbrains.kotlin.gradle.dsl.JvmTarget
import java.util.Properties
import javax.inject.Inject

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// Release signing comes from android/keystore.properties or VICTORIOUS_* environment variables.
// The keystore is a secret: it is git-ignored and must never be committed.
val keystoreProps = Properties().apply {
    rootProject.file("keystore.properties").takeIf { it.exists() }?.inputStream()?.use(::load)
}
fun secret(property: String, env: String): String? = keystoreProps.getProperty(property) ?: System.getenv(env)
val releaseKeystore = secret("storeFile", "VICTORIOUS_KEYSTORE")

android {
    namespace = "framework.victorious.networking"
    compileSdk = 36

    defaultConfig {
        applicationId = "framework.victorious.networking.v2" // new id: installs beside v1.0.0 (whose signing key is unavailable)
        minSdk = 24
        targetSdk = 36
        versionCode = 14
        versionName = "2.12.0"
    }

    signingConfigs {
        if (releaseKeystore != null) {
            create("release") {
                storeFile = file(releaseKeystore)
                storePassword = secret("storePassword", "VICTORIOUS_KEYSTORE_PASSWORD")
                keyAlias = secret("keyAlias", "VICTORIOUS_KEY_ALIAS")
                keyPassword = secret("keyPassword", "VICTORIOUS_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(getDefaultProguardFile("proguard-android-optimize.txt"), "proguard-rules.pro")
            signingConfig = if (releaseKeystore != null) {
                signingConfigs.getByName("release")
            } else {
                logger.warn("No release keystore configured: signing the release build with the DEBUG key. Do not distribute it.")
                signingConfigs.getByName("debug")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    buildFeatures { buildConfig = true }

    // Media must stay uncompressed so AssetManager.openFd() can serve byte ranges for video seeking.
    androidResources { noCompress += listOf("mp4", "pdf", "epub", "zip") }

    lint {
        abortOnError = true
        warningsAsErrors = false
        checkReleaseBuilds = true
    }

}

kotlin { compilerOptions { jvmTarget.set(JvmTarget.JVM_17) } }

dependencies {
    implementation("androidx.core:core-ktx:1.16.0")
    implementation("androidx.activity:activity-ktx:1.10.1")
    implementation("androidx.webkit:webkit:1.14.0")
    testImplementation("junit:junit:4.13.2")
}

// The course bundle is produced by `npm run assemble` at the repository root. It is registered as a
// generated asset source so that every task reading assets (merge, lint, packaging) depends on it.
abstract class SyncCourse : DefaultTask() {
    @get:InputDirectory
    @get:PathSensitive(PathSensitivity.RELATIVE)
    abstract val bundle: DirectoryProperty

    @get:OutputDirectory
    abstract val output: DirectoryProperty

    @get:Inject
    abstract val fs: FileSystemOperations

    @TaskAction
    fun sync() {
        fs.sync {
            from(bundle)
            into(output.dir("course"))
        }
    }
}

val syncCourse = tasks.register<SyncCourse>("syncCourse") {
    description = "Copies build/course (from `npm run assemble`) into the app's assets."
    bundle.set(rootProject.layout.projectDirectory.dir("../build/course"))
    output.set(layout.buildDirectory.dir("generated/course-assets"))
}

androidComponents {
    onVariants { variant ->
        variant.sources.assets?.addGeneratedSourceDirectory(syncCourse, SyncCourse::output)
    }
}
