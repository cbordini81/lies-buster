plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

// The test key belongs to the build machine, never to the repository. A keystore
// committed beside its password lets anyone who can read the repository sign a
// build the phone accepts as an update to this app, so both are gone: each
// machine makes its own key in its home directory with
// native/android/ensure-test-key.sh and passes it in here, exactly as the upload
// key is passed in. That keeps one stable identity on a machine — an install
// still updates the build before it — while nothing sensitive sits in source.
val testStore = file(System.getenv("LB_TEST_KEYSTORE") ?: "test-key.p12")
val testStorePassword = System.getenv("LB_TEST_STORE_PASSWORD")
val testKeyAlias = System.getenv("LB_TEST_KEY_ALIAS") ?: "liesbuster"
val testKeyPassword = System.getenv("LB_TEST_KEY_PASSWORD") ?: testStorePassword
// Usable only where the machine holds the key and knows its password.
val testKeyReady = testStore.exists() && !testStorePassword.isNullOrBlank()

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
        // The test key, made by this machine and kept in its home directory. One
        // stable key per machine is what makes an install an update rather than
        // a rejection: Android refuses a build signed by a different key over the
        // one already on the phone. It is a test key only — it cannot publish
        // anything, and release builds still use the upload key from the Cloud
        // Shell.
        create("testkey") {
            if (testKeyReady) {
                storeFile = testStore
                storePassword = testStorePassword
                keyAlias = testKeyAlias
                keyPassword = testKeyPassword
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
            if (testKeyReady) {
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