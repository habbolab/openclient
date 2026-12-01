var isMobileCall;
var isMobileInfo;
var initIsMobileDevice = __esm(() => {
  "use strict";

  initIsMobileModule();
  isMobileCall = isMobile.default ?? isMobile;
  isMobileInfo = isMobileCall(globalThis.navigator);
});
