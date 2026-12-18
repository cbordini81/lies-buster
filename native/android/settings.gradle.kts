pluginManagement {
    repositories {
        // Google's own mirror of Maven Central is asked first. Maven Central
        // rate-limits the shared addresses cloud runners use and answers 429 Too
        // Many Requests, which fails the build for a reason that has nothing to do
        // with the code — that is exactly what stopped the 16:47 build while it
        // was resolving the Kotlin plugin. The mirror carries the same artifacts.
        maven("https://maven-central.storage-download.googleapis.com/maven2/")
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories {
        maven("https://maven-central.storage-download.googleapis.com/maven2/")
        google()
        mavenCentral()
    }
}

rootProject.name = "LiesBuster"
include(":app")