var PlatformData = class PlatformData {
  static {
    __name(this, "PlatformData");
  }
  static DEVICE_TYPE_DESKTOP = 2;
  static DEVICE_TYPE_PHONE = 0;
  static DEVICE_TYPE_TABLET = 1;
  static PHONE_SCALE_FACTOR = 0.65;
  static PLATFORM_ANDROID = 0;
  static PLATFORM_DESKTOP = -1;
  static PLATFORM_IOS = 1;
  static MAX_DYNAMIC_TEXTURE_DIMENSION_HD = 2048;
  static MAX_DYNAMIC_TEXTURE_DIMENSION_SD = 512;
  static _scale = 1;
  static _deviceType = PlatformData.DEVICE_TYPE_DESKTOP;
  static _initialized = false;
  static _isLowMemoryDevice = false;
  static _nativeApplicationProxy = null;
  static _platform = PlatformData.PLATFORM_DESKTOP;
  static init() {
    if (!PlatformData._initialized) {
      PlatformData.initOs();
      PlatformData.initDeviceType();
      PlatformData.initScale();
      PlatformData.initLowMem();
      PlatformData._initialized = true;
    }
  }
  static set nativeApplicationProxy(nativeApplicationProxy) {
    PlatformData._nativeApplicationProxy = nativeApplicationProxy;
  }
  static get nativeApplicationProxy() {
    return PlatformData._nativeApplicationProxy;
  }
  static get isDeviceHD() {
    return Math.max(Capabilities.screenResolutionX, Capabilities.screenResolutionY) < 1600
      ? false
      : PlatformData.scale > 0.75;
  }
  static get isSmallScreenDevice() {
    return !PlatformData.isDeviceHD || PlatformData.isPhone();
  }
  static get isWideScreenDevice() {
    let e = Math.max(Capabilities.screenResolutionX, Capabilities.screenResolutionY);
    let t = Math.max(1, Math.min(Capabilities.screenResolutionX, Capabilities.screenResolutionY));
    return e / t > 2;
  }
  static get requiresWideMargins() {
    return PlatformData.isiPhoneX;
  }
  static get isiPhoneX() {
    let e = Math.max(Capabilities.screenResolutionX, Capabilities.screenResolutionY);
    let t = Math.min(Capabilities.screenResolutionX, Capabilities.screenResolutionY);
    return PlatformData.isIos() && e === 2436 && t === 1125;
  }
  static get isLowMemoryDevice() {
    PlatformData.init();
    return PlatformData._isLowMemoryDevice;
  }
  static smartScaleFactor() {
    return PlatformData.isDeviceHD ? 2 : 1;
  }
  static get scale() {
    PlatformData.init();
    return PlatformData._scale;
  }
  static evenScale(e) {
    let t = (e * PlatformData.scale) | 0;
    t = (t | 1) - 1;
    return t;
  }
  static get maxDynamicTextureDimension() {
    return PlatformData.isLowMemoryDevice
      ? PlatformData.MAX_DYNAMIC_TEXTURE_DIMENSION_SD
      : PlatformData.MAX_DYNAMIC_TEXTURE_DIMENSION_HD;
  }
  static isAndroid() {
    PlatformData.init();
    return PlatformData._platform === PlatformData.PLATFORM_ANDROID;
  }
  static isIos() {
    PlatformData.init();
    return PlatformData._platform === PlatformData.PLATFORM_IOS;
  }
  static isDesktop() {
    PlatformData.init();
    return PlatformData._platform === PlatformData.PLATFORM_DESKTOP;
  }
  static isPhone() {
    PlatformData.init();
    return PlatformData._deviceType === PlatformData.DEVICE_TYPE_PHONE;
  }
  static platformId() {
    PlatformData.init();
    return PlatformData._platform;
  }
  static platformString() {
    switch (PlatformData.platformId()) {
      case PlatformData.PLATFORM_IOS:
        return "ios";
      case PlatformData.PLATFORM_ANDROID:
        return "android";
      case PlatformData.PLATFORM_DESKTOP:
        return "desktop";
      default:
        return "unknown";
    }
  }
  static deviceType() {
    PlatformData.init();
    return PlatformData._deviceType;
  }
  static isIOSSimulator() {
    return PlatformData.isIos() && Capabilities.os.includes("x86");
  }
  static getDeviceStringForLogging() {
    let e = "";
    if (PlatformData.isAndroid()) {
      e += "ANDROID";
    } else {
      if (PlatformData.isIos()) {
        e += "IOS";
      } else {
        e += "FLASH";
      }
    }
    e += ".";
    if (PlatformData.isDesktop()) {
      e += "UNKNOWN";
    } else {
      if (PlatformData.isPhone()) {
        e += "PHONE";
      } else {
        e += "TABLET";
      }
    }
    return e;
  }
  static initOs() {
    let e = typeof navigator > "u" ? "" : navigator.userAgent.toLowerCase();
    let t = Capabilities.version.toLowerCase();
    if (t.includes("ios") || /(iphone|ipad|ipod|ios)/.test(e)) {
      PlatformData._platform = PlatformData.PLATFORM_IOS;
      return;
    }
    if (t.includes("and") || /android/.test(e)) {
      PlatformData._platform = PlatformData.PLATFORM_ANDROID;
      return;
    }
    PlatformData._platform = PlatformData.PLATFORM_DESKTOP;
  }
  static initScale() {
    let e = typeof window < "u" && Number.isFinite(window.devicePixelRatio) ? Math.max(1, window.devicePixelRatio) : 1;
    if (PlatformData._platform === PlatformData.PLATFORM_DESKTOP) {
      PlatformData._scale = 1;
      return;
    }
    PlatformData._scale =
      PlatformData._deviceType === PlatformData.DEVICE_TYPE_PHONE ? e * PlatformData.PHONE_SCALE_FACTOR : e;
  }
  static initDeviceType() {
    if (PlatformData._platform === PlatformData.PLATFORM_DESKTOP) {
      PlatformData._deviceType = PlatformData.DEVICE_TYPE_DESKTOP;
      return;
    }
    let e = typeof screen > "u" ? 0 : Math.min(screen.width || 0, screen.height || 0);
    PlatformData._deviceType = e >= 768 ? PlatformData.DEVICE_TYPE_TABLET : PlatformData.DEVICE_TYPE_PHONE;
  }
  static initLowMem() {
    if (PlatformData._platform === PlatformData.PLATFORM_IOS) {
      let e = ["iPhone4,1", "iPad2,1", "iPad2,2", "iPad2,3", "iPad2,4", "iPad2,5", "iPad2,6", "iPad2,7", "iPod5,1"];
      let t = Capabilities.os;
      PlatformData._isLowMemoryDevice = e.some((r) => t.includes(r));
      return;
    }
    PlatformData._isLowMemoryDevice = !(
      Math.max(Capabilities.screenResolutionX, Capabilities.screenResolutionY) >= 1600 && PlatformData._scale > 0.75
    );
  }
};
