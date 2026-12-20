var CommunicationUtils = class CommunicationUtils {
  static {
    __name(this, "CommunicationUtils");
  }
  static LOGIN_METHOD_FACEBOOK = "facebook";
  static LOGIN_METHOD_HABBO = "habbo";
  static SOL_PROPERTY_APP_RATER_STATUS = "ratingstatus";
  static SOL_PROPERTY_APP_RATER_TIMESTAMP = "ratingstatustime";
  static SOL_PROPERTY_CHARACTER_ID = "userid";
  static SOL_PROPERTY_CHARACTER_UNIQUE_ID = "useruniqueid";
  static SOL_PROPERTY_ENVIRONMENT = "environment";
  static SOL_PROPERTY_LOGIN_METHOD = "loginmethod";
  static SOL_PROPERTY_LOGIN_NAME = "login";
  static SOL_PROPERTY_MACHINE_ID = "machineid";
  static SOL_PROPERTY_REMEMBER_LOGIN = "autologin";
  static SOL_ID = "fuselogin";
  static SOL_PROPERTY_PASSWORD = "password";
  static _forcedAutoLoginEnabled = false;
  static clearAllLoginData() {
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_LOGIN_METHOD, null);
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_ENVIRONMENT, null);
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_CHARACTER_ID, null);
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_REMEMBER_LOGIN, null);
    CommunicationUtils.forcedAutoLoginEnabled = false;
  }
  static get forcedAutoLoginEnabled() {
    return CommunicationUtils._forcedAutoLoginEnabled;
  }
  static set forcedAutoLoginEnabled(enabled) {
    CommunicationUtils._forcedAutoLoginEnabled = enabled;
  }
  static resetPassword() {
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_PASSWORD, "");
  }
  static restorePassword() {
    return CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_PASSWORD, "");
  }
  static propertyExists(name) {
    return CommunicationUtils.readSOLProperty(name) != null;
  }
  static writeSOLProperty(name, value) {
    let data = CommunicationUtils.readSOLData();
    if (value == null) {
      delete data[name];
    } else {
      data[name] = value;
    }
    CommunicationUtils.writeSOLData(data);
  }
  static readSOLProperty(name, defaultValue = null) {
    let value = CommunicationUtils.readSOLData()[name] ?? defaultValue;
    if (name === CommunicationUtils.SOL_PROPERTY_ENVIRONMENT && typeof value == "string") {
      value = value.replace("hh", "").replace("br", "pt").replace("us", "en");
    }
    return value;
  }
  static readSOLString(name, defaultValue = null) {
    let value = CommunicationUtils.readSOLProperty(name, defaultValue);
    return value == null || value === "" ? null : String(value);
  }
  static readSOLBoolean(name, defaultValue = null) {
    let text = String(CommunicationUtils.readSOLProperty(name, defaultValue) ?? "");
    return text.toLowerCase() === "true" || text === "1";
  }
  static readSOLInteger(name, defaultValue = null) {
    return Number.parseInt(String(CommunicationUtils.readSOLProperty(name, defaultValue) ?? ""), 10);
  }
  static readSOLNumber(name, defaultValue = null) {
    return Number.parseFloat(String(CommunicationUtils.readSOLProperty(name, defaultValue) ?? ""));
  }
  static decodeFromBitmap(bitmapData) {
    let flashPoint = new FlashPoint(4, 39);
    let regionSize = new FlashPoint(80, 30);
    let decoded = "";
    let bitIndex = 0;
    let currentByte = 0;
    let rowOffset = 0;
    for (let i = flashPoint.y; i < flashPoint.y + regionSize.y; i++) {
      for (let j = flashPoint.x; j < flashPoint.x + regionSize.x; j++) {
        let pixel32 = bitmapData.getPixel32(j, i + rowOffset);
        let channels = [(pixel32 >>> 24) & 255, (pixel32 >>> 16) & 255, (pixel32 >>> 8) & 255, pixel32 & 255];
        for (let k = 1; k < 4; k++) {
          let bit = (channels[k] ?? 0) & 1;
          currentByte |= bit << (7 - bitIndex);
          if (bitIndex === 7) {
            decoded += String.fromCharCode(currentByte);
            currentByte = 0;
            bitIndex = 0;
          } else {
            bitIndex++;
          }
        }
        if (j % 2 === 0) {
          rowOffset++;
        }
      }
      rowOffset = 0;
    }
    return decoded;
  }
  static xor(text, key) {
    let result = "";
    let keyIndex = 0;
    for (let i = 0; i < text.length; i++) {
      let charCode = text.charCodeAt(i);
      result += String.fromCharCode(charCode ^ key.charCodeAt(keyIndex));
      keyIndex++;
      if (keyIndex === key.length) {
        keyIndex = 0;
      }
    }
    return result;
  }
  static generateFingerprint() {
    try {
      let userAgent = typeof navigator < "u" ? navigator.userAgent : "";
      let plugins =
        typeof navigator < "u" && navigator.plugins != null
          ? Array.from(navigator.plugins, (plugin) => plugin.name || plugin.filename || "").join(",")
          : "";
      let serverString = Capabilities.serverString;
      let timezoneOffset = String(new Date().getTimezoneOffset());
      let fonts = FlashFont.enumerateFonts(true);
      let fontNames = [];
      for (let font of fonts)
        if (!(font.fontType === FlashFont.EMBEDDED || font.fontStyle !== FlashFont.REGULAR)) {
          fontNames.push(font.fontName);
        }
      let fontList = fontNames.join(",");
      let source = `${userAgent}#${serverString}#${timezoneOffset}#${plugins}#${fontList}`;
      let byteArray = new ByteArray();
      let md5Hasher = new MD5();
      let hash = "";
      byteArray.writeUTFBytes(source);
      hash = Hex.fromArray(md5Hasher.hash(byteArray), false);
      return plugins.length === 0 ? `~${hash}` : hash;
    } catch {}
    return "";
  }
  static generateRandomHexString(length = 16) {
    let byteCount = Math.max(1, Math.ceil(length / 2));
    let uint8Array = new Uint8Array(byteCount);
    if (typeof crypto < "u" && typeof crypto.getRandomValues == "function") crypto.getRandomValues(uint8Array);
    else for (let i = 0; i < uint8Array.length; i++) uint8Array[i] = Math.floor(Math.random() * 256);
    return Array.from(uint8Array, (byte) => byte.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, length);
  }
  static removeProtocol(url) {
    return url.replace("http://", "").replace("https://", "");
  }
  static readSOLData() {
    try {
      if (typeof localStorage > "u") return {};
      let item = localStorage.getItem(CommunicationUtils.SOL_ID);
      return item == null || item.length === 0 ? {} : (JSON.parse(item) ?? {});
    } catch {
      return {};
    }
  }
  static writeSOLData(data) {
    try {
      if (typeof localStorage > "u") return;
      localStorage.setItem(CommunicationUtils.SOL_ID, JSON.stringify(data));
    } catch {}
  }
};
