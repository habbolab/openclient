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
  static set forcedAutoLoginEnabled(e) {
    CommunicationUtils._forcedAutoLoginEnabled = e;
  }
  static resetPassword() {
    CommunicationUtils.writeSOLProperty(CommunicationUtils.SOL_PROPERTY_PASSWORD, "");
  }
  static restorePassword() {
    return CommunicationUtils.readSOLString(CommunicationUtils.SOL_PROPERTY_PASSWORD, "");
  }
  static propertyExists(e) {
    return CommunicationUtils.readSOLProperty(e) != null;
  }
  static writeSOLProperty(e, t) {
    let r = CommunicationUtils.readSOLData();
    if (t == null) {
      delete r[e];
    } else {
      r[e] = t;
    }
    CommunicationUtils.writeSOLData(r);
  }
  static readSOLProperty(e, t = null) {
    let a = CommunicationUtils.readSOLData()[e] ?? t;
    if (e === CommunicationUtils.SOL_PROPERTY_ENVIRONMENT && typeof a == "string") {
      a = a.replace("hh", "").replace("br", "pt").replace("us", "en");
    }
    return a;
  }
  static readSOLString(e, t = null) {
    let r = CommunicationUtils.readSOLProperty(e, t);
    return r == null || r === "" ? null : String(r);
  }
  static readSOLBoolean(e, t = null) {
    let r = String(CommunicationUtils.readSOLProperty(e, t) ?? "");
    return r.toLowerCase() === "true" || r === "1";
  }
  static readSOLInteger(e, t = null) {
    return Number.parseInt(String(CommunicationUtils.readSOLProperty(e, t) ?? ""), 10);
  }
  static readSOLNumber(e, t = null) {
    return Number.parseFloat(String(CommunicationUtils.readSOLProperty(e, t) ?? ""));
  }
  static decodeFromBitmap(bitmapData) {
    let flashPoint = new FlashPoint(4, 39);
    let flashPoint2 = new FlashPoint(80, 30);
    let s = "";
    let o = 0;
    let d = 0;
    let c = 0;
    for (let i = flashPoint.y; i < flashPoint.y + flashPoint2.y; i++) {
      for (let j = flashPoint.x; j < flashPoint.x + flashPoint2.x; j++) {
        let pixel32 = bitmapData.getPixel32(j, i + c);
        let _ = [(pixel32 >>> 24) & 255, (pixel32 >>> 16) & 255, (pixel32 >>> 8) & 255, pixel32 & 255];
        for (let k = 1; k < 4; k++) {
          let p = (_[k] ?? 0) & 1;
          d |= p << (7 - o);
          if (o === 7) {
            s += String.fromCharCode(d);
            d = 0;
            o = 0;
          } else {
            o++;
          }
        }
        if (j % 2 === 0) {
          c++;
        }
      }
      c = 0;
    }
    return s;
  }
  static xor(e, t) {
    let r = "";
    let a = 0;
    for (let i = 0; i < e.length; i++) {
      let o = e.charCodeAt(i);
      r += String.fromCharCode(o ^ t.charCodeAt(a));
      a++;
      if (a === t.length) {
        a = 0;
      }
    }
    return r;
  }
  static generateFingerprint() {
    try {
      let e = typeof navigator < "u" ? navigator.userAgent : "";
      let t =
        typeof navigator < "u" && navigator.plugins != null
          ? Array.from(navigator.plugins, (_) => _.name || _.filename || "").join(",")
          : "";
      let serverString = Capabilities.serverString;
      let a = String(new Date().getTimezoneOffset());
      let s = FlashFont.enumerateFonts(true);
      let o = [];
      for (let _ of s)
        if (!(_.fontType === FlashFont.EMBEDDED || _.fontStyle !== FlashFont.REGULAR)) {
          o.push(_.fontName);
        }
      let d = o.join(",");
      let c = `${e}#${serverString}#${a}#${t}#${d}`;
      let byteArray = new ByteArray();
      let md5 = new MD5();
      let b = "";
      byteArray.writeUTFBytes(c);
      b = Hex.fromArray(md5.hash(byteArray), false);
      return t.length === 0 ? `~${b}` : b;
    } catch {}
    return "";
  }
  static generateRandomHexString(e = 16) {
    let t = Math.max(1, Math.ceil(e / 2));
    let uint8Array = new Uint8Array(t);
    if (typeof crypto < "u" && typeof crypto.getRandomValues == "function") crypto.getRandomValues(uint8Array);
    else for (let i = 0; i < uint8Array.length; i++) uint8Array[i] = Math.floor(Math.random() * 256);
    return Array.from(uint8Array, (a) => a.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, e);
  }
  static removeProtocol(e) {
    return e.replace("http://", "").replace("https://", "");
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
  static writeSOLData(e) {
    try {
      if (typeof localStorage > "u") return;
      localStorage.setItem(CommunicationUtils.SOL_ID, JSON.stringify(e));
    } catch {}
  }
};
