function createMatch(i) {
  return function (e) {
    return e.test(i);
  };
}
function isMobile(i) {
  var e = { userAgent: "", platform: "", maxTouchPoints: 0 };
  if (!i && typeof navigator < "u") {
    e = { userAgent: navigator.userAgent, platform: navigator.platform, maxTouchPoints: navigator.maxTouchPoints || 0 };
  } else {
    if (typeof i == "string") {
      e.userAgent = i;
    } else {
      if (i && i.userAgent) {
        e = { userAgent: i.userAgent, platform: i.platform, maxTouchPoints: i.maxTouchPoints || 0 };
      }
    }
  }
  var t = e.userAgent;
  var r = t.split("[FBAN");
  if (typeof r[1] < "u") {
    t = r[0];
  }
  r = t.split("Twitter");
  if (typeof r[1] < "u") {
    t = r[0];
  }
  var a = createMatch(t);
  var s = {
    apple: {
      phone: a(appleIphone) && !a(windowsPhone),
      ipod: a(appleIpod),
      tablet: !a(appleIphone) && (a(appleTablet) || isAppleTabletOnIos13(e)) && !a(windowsPhone),
      universal: a(appleUniversal),
      device:
        (a(appleIphone) || a(appleIpod) || a(appleTablet) || a(appleUniversal) || isAppleTabletOnIos13(e)) &&
        !a(windowsPhone),
    },
    amazon: {
      phone: a(amazonPhone),
      tablet: !a(amazonPhone) && a(amazonTablet),
      device: a(amazonPhone) || a(amazonTablet),
    },
    android: {
      phone: (!a(windowsPhone) && a(amazonPhone)) || (!a(windowsPhone) && a(androidPhone)),
      tablet: !a(windowsPhone) && !a(amazonPhone) && !a(androidPhone) && (a(amazonTablet) || a(androidTablet)),
      device:
        (!a(windowsPhone) && (a(amazonPhone) || a(amazonTablet) || a(androidPhone) || a(androidTablet))) ||
        a(/\bokhttp\b/i),
    },
    windows: { phone: a(windowsPhone), tablet: a(windowsTablet), device: a(windowsPhone) || a(windowsTablet) },
    other: {
      blackberry: a(otherBlackBerry),
      blackberry10: a(otherBlackBerry10),
      opera: a(otherOpera),
      firefox: a(otherFirefox),
      chrome: a(otherChrome),
      device: a(otherBlackBerry) || a(otherBlackBerry10) || a(otherOpera) || a(otherFirefox) || a(otherChrome),
    },
    any: false,
    phone: false,
    tablet: false,
  };
  s.any = s.apple.device || s.android.device || s.windows.device || s.other.device;
  s.phone = s.apple.phone || s.android.phone || s.windows.phone;
  s.tablet = s.apple.tablet || s.android.tablet || s.windows.tablet;
  return s;
}
var appleIphone;
var appleIpod;
var appleTablet;
var appleUniversal;
var androidPhone;
var androidTablet;
var amazonPhone;
var amazonTablet;
var windowsPhone;
var windowsTablet;
var otherBlackBerry;
var otherBlackBerry10;
var otherOpera;
var otherChrome;
var otherFirefox;
var isAppleTabletOnIos13;
var initIsMobileMatchers = __esm(() => {
  "use strict";

  appleIphone = /iPhone/i;
  appleIpod = /iPod/i;
  appleTablet = /iPad/i;
  appleUniversal = /\biOS-universal(?:.+)Mac\b/i;
  androidPhone = /\bAndroid(?:.+)Mobile\b/i;
  androidTablet = /Android/i;
  amazonPhone = /(?:SD4930UR|\bSilk(?:.+)Mobile\b)/i;
  amazonTablet = /Silk/i;
  windowsPhone = /Windows Phone/i;
  windowsTablet = /\bWindows(?:.+)ARM\b/i;
  otherBlackBerry = /BlackBerry/i;
  otherBlackBerry10 = /BB10/i;
  otherOpera = /Opera Mini/i;
  otherChrome = /\b(CriOS|Chrome)(?:.+)Mobile/i;
  otherFirefox = /Mobile(?:.+)Firefox\b/i;
  isAppleTabletOnIos13 = __name(function (i) {
    return (
      typeof i < "u" &&
      i.platform === "MacIntel" &&
      typeof i.maxTouchPoints == "number" &&
      i.maxTouchPoints > 1 &&
      typeof MSStream > "u"
    );
  }, "isAppleTabletOnIos13");
  __name(createMatch, "createMatch");
  __name(isMobile, "isMobile");
});
