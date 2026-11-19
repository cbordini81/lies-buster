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
        // passes the next one in and keeps the count between builds.
        versionCode = (System.getenv("LB_VERSION_CODE") ?: "1").toInt()
        versionName = System.getenv("LB_VERSION_NAME") ?: "1.0"
    }

    // The upload key is supplied by the build script through environment
    // variables, so no keystore or password is ever stored in the repository.
    signingConfigs {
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