const fs = require('fs');
const path = require('path');
const {
  withDangerousMod,
  withMainApplication,
} = require('@expo/config-plugins');

const VOLUME_MODULE_KT = `package __PACKAGE__

import android.content.Context
import android.media.AudioManager
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class CandlixVolumeModule(reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "CandlixVolume"

  @ReactMethod
  fun forceMaxMediaVolume(promise: Promise) {
    try {
      val audioManager =
        reactApplicationContext.getSystemService(Context.AUDIO_SERVICE) as AudioManager
      val maxVolume = audioManager.getStreamMaxVolume(AudioManager.STREAM_MUSIC)
      audioManager.setStreamVolume(AudioManager.STREAM_MUSIC, maxVolume, 0)
      val currentVolume = audioManager.getStreamVolume(AudioManager.STREAM_MUSIC)

      val result = Arguments.createMap().apply {
        putInt("maxVolume", maxVolume)
        putInt("currentVolume", currentVolume)
        putBoolean("isMaxReached", currentVolume >= maxVolume)
      }
      promise.resolve(result)
    } catch (e: Exception) {
      promise.reject("VOLUME_ERROR", e.message, e)
    }
  }
}
`;

const VOLUME_PACKAGE_KT = `package __PACKAGE__

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

class CandlixVolumePackage : ReactPackage {
  override fun createNativeModules(reactContext: ReactApplicationContext): List<NativeModule> =
    listOf(CandlixVolumeModule(reactContext))

  override fun createViewManagers(reactContext: ReactApplicationContext): List<ViewManager<*, *>> =
    emptyList()
}
`;

function withCandlixVolumeNativeFiles(config) {
  return withDangerousMod(config, [
    'android',
    async (modConfig) => {
      const pkg = modConfig.android?.package || 'com.eggcandling.classifier';
      const pkgPath = pkg.replace(/\./g, path.sep);
      const targetDir = path.join(
        modConfig.modRequest.platformProjectRoot,
        'app',
        'src',
        'main',
        'java',
        pkgPath
      );

      fs.mkdirSync(targetDir, { recursive: true });
      fs.writeFileSync(
        path.join(targetDir, 'CandlixVolumeModule.kt'),
        VOLUME_MODULE_KT.replace(/__PACKAGE__/g, pkg),
        'utf8'
      );
      fs.writeFileSync(
        path.join(targetDir, 'CandlixVolumePackage.kt'),
        VOLUME_PACKAGE_KT.replace(/__PACKAGE__/g, pkg),
        'utf8'
      );

      return modConfig;
    },
  ]);
}

function withCandlixVolumeMainApplication(config) {
  return withMainApplication(config, (modConfig) => {
    let contents = modConfig.modResults.contents;
    const pkg = modConfig.android?.package || 'com.eggcandling.classifier';
    const importLine = `import ${pkg}.CandlixVolumePackage`;

    if (!contents.includes(importLine)) {
      contents = contents.replace(
        /^(package\s+[^\r\n]+)/m,
        `$1\n\n${importLine}`
      );
    }

    if (!contents.includes('CandlixVolumePackage()')) {
      if (contents.includes('PackageList(this).packages.apply {')) {
        contents = contents.replace(
          'PackageList(this).packages.apply {',
          'PackageList(this).packages.apply {\n              add(CandlixVolumePackage())'
        );
      } else if (contents.includes('return PackageList(this).packages')) {
        contents = contents.replace(
          'return PackageList(this).packages',
          'return PackageList(this).packages.apply { add(CandlixVolumePackage()) }'
        );
      }
    }

    modConfig.modResults.contents = contents;
    return modConfig;
  });
}

module.exports = function withVolumeControl(config) {
  config = withCandlixVolumeNativeFiles(config);
  config = withCandlixVolumeMainApplication(config);
  return config;
};
