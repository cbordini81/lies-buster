// Root build file. Versions are pinned so a cloud build is reproducible.
plugins {
    // 8.11.1 is needed for compileSdk 36, which Play now requires.
    id("com.android.application") version "8.11.1" apply false
    id("org.jetbrains.kotlin.android") version "2.1.21" apply false
}