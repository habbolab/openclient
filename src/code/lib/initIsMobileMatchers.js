function createMatch(userAgent) {
  return function (regex) {
    return regex.test(userAgent);
  };
}
function isMobile(userAgentOrNavigator) {
  var navigatorInfo = { userAgent: "", platform: "", maxTouchPoints: 0 };
  if (!userAgentOrNavigator && typeof navigator < "u") {
    navigatorInfo = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      maxTouchPoints: navigator.maxTouchPoints || 0,
    };
  } else {
    if (typeof userAgentOrNavigator == "string") {
      navigatorInfo.userAgent = userAgentOrNavigator;
    } else {
      if (userAgentOrNavigator && userAgentOrNavigator.userAgent) {
        navigatorInfo = {
          userAgent: userAgentOrNavigator.userAgent,
          platform: userAgentOrNavigator.platform,
          maxTouchPoints: userAgentOrNavigator.maxTouchPoints || 0,
        };
      }
    }
  }
  var userAgent = navigatorInfo.userAgent;
  var parts = userAgent.split("[FBAN");
  if (typeof parts[1] < "u") {
    userAgent = parts[0];
  }
  parts = userAgent.split("Twitter");
  if (typeof parts[1] < "u") {
    userAgent = parts[0];
  }
  var match = createMatch(userAgent);
  var result = {
    apple: {
      phone: match(appleIphone) && !match(windowsPhone),
      ipod: match(appleIpod),
      tablet:
        !match(appleIphone) && (match(appleTablet) || isAppleTabletOnIos13(navigatorInfo)) && !match(windowsPhone),
      universal: match(appleUniversal),
      device:
        (match(appleIphone) ||
          match(appleIpod) ||
          match(appleTablet) ||
          match(appleUniversal) ||
          isAppleTabletOnIos13(navigatorInfo)) &&
        !match(windowsPhone),
    },
    amazon: {
      phone: match(amazonPhone),
      tablet: !match(amazonPhone) && match(amazonTablet),
      device: match(amazonPhone) || match(amazonTablet),
    },
    android: {
      phone: (!match(windowsPhone) && match(amazonPhone)) || (!match(windowsPhone) && match(androidPhone)),
      tablet:
        !match(windowsPhone) &&
        !match(amazonPhone) &&
        !match(androidPhone) &&
        (match(amazonTablet) || match(androidTablet)),
      device:
        (!match(windowsPhone) &&
          (match(amazonPhone) || match(amazonTablet) || match(androidPhone) || match(androidTablet))) ||
        match(/\bokhttp\b/i),
    },
    windows: {
      phone: match(windowsPhone),
      tablet: match(windowsTablet),
      device: match(windowsPhone) || match(windowsTablet),
    },
    other: {
      blackberry: match(otherBlackBerry),
      blackberry10: match(otherBlackBerry10),
      opera: match(otherOpera),
      firefox: match(otherFirefox),
      chrome: match(otherChrome),
      device:
        match(otherBlackBerry) ||
        match(otherBlackBerry10) ||
        match(otherOpera) ||
        match(otherFirefox) ||
        match(otherChrome),
    },
    any: false,
    phone: false,
    tablet: false,
  };
  result.any = result.apple.device || result.android.device || result.windows.device || result.other.device;
  result.phone = result.apple.phone || result.android.phone || result.windows.phone;
  result.tablet = result.apple.tablet || result.android.tablet || result.windows.tablet;
  return result;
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
  isAppleTabletOnIos13 = __name(function (navigatorInfo) {
    return (
      typeof navigatorInfo < "u" &&
      navigatorInfo.platform === "MacIntel" &&
      typeof navigatorInfo.maxTouchPoints == "number" &&
      navigatorInfo.maxTouchPoints > 1 &&
      typeof MSStream > "u"
    );
  }, "isAppleTabletOnIos13");
  __name(createMatch, "createMatch");
  __name(isMobile, "isMobile");
});
