# Source this file before building or running the Android app locally:
#   source scripts/android-env.sh
#
# These paths point to a user-local JDK and Android SDK installed without admin rights.
# Adjust them if you install the tools elsewhere (for example Android Studio).

export JAVA_HOME="$HOME/tools/jdk-21/Contents/Home"
export ANDROID_HOME="$HOME/tools/android-sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$JAVA_HOME/bin:$ANDROID_HOME/cmdline-tools/latest/bin:$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
