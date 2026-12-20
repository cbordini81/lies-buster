plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.liesbuster.app"
    // Play refuses a new release below API 36.
    compileSdk = 36

    defaultConfig {
        applicationId = "com.liesbuster.app"
        minSdk = 24
        targetSdk = 36
        // Play refuses a version code it has already seen, so the build script
        // passes the next one in and keeps the count between builds. A build
        // made without it would quietly carry 1 — the code the very first
        // upload already spent — and Play would turn the bundle away after
        // compiling it. A missing code therefore stops the build here, where it
        // costs a second, instead of at the upload, where it costs a release.
        versionCode = (
            System.getenv("LB_VERSION_CODE")
                ?: error("LB_VERSION_CODE is not set. Build with build-in-cloud.sh, which stamps a fresh version code for every upload.")
        ).toInt()
        versionName = System.getenv("LB_VERSION_NAME")
            ?: error("LB_VERSION_NAME is not set. Build with build-in-cloud.sh, which names every version it builds.")
    }

    // The upload key is supplied by the build script through environment
    // variables, so no keystore or password is ever stored in the repository.
    signingConfigs {
        // The test key, kept in the repository on purpose. A CI runner makes a
        // fresh debug key on every build, and Android refuses to install a build
        // signed by a different key over the one already on the phone: every
        // "fixed" APK was rejected as an update and the phone kept running the
        // first build it ever received. One stable key makes an install an update
        // again. It is a test key only — it cannot publish anything, and release
        // builds still use the upload key from the Cloud Shell.
        create("testkey") {
            val store = rootProject.file("test-key.p12")
            if (store.exists()) {
                storeFile = store
                storePassword = "liesbuster"
                keyAlias = "liesbuster"
                keyPassword = "liesbuster"
                storeType = "PKCS12"
            }
        }
        create("release") {
            val keystore = System.getenv("LB_KEYSTORE")
            if (!keystore.isNullOrBlank()) {
                storeFile = file(keystore)
                storePassword = System.getenv("LB_STORE_PASSWORD")
                keyAlias = System.getenv("LB_KEY_ALIAS") ?: "upload"
                keyPassword = System.getenv("LB_KEY_PASSWORD")
                // keytool writes PKCS12 by default, so the type must match it.
                storeType = "PKCS12"
            }
        }
    }

    buildTypes {
        debug {
            if (rootProject.file("test-key.p12").exists()) {
                signingConfig = signingConfigs.getByName("testkey")
            }
        }
        release {
            isMinifyEnabled = false
            if (!System.getenv("LB_KEYSTORE").isNullOrBlank()) {
                signingConfig = signingConfigs.getByName("release")
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.appcompat:appcompat:1.7.0")
    // Play requires Billing Library 8.0.0 or newer.
    implementation("com.android.billingclient:billing:8.0.0")
}