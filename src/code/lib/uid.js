function uid(i = "default") {
  if (uidCache[i] === void 0) {
    uidCache[i] = -1;
  }
  return ++uidCache[i];
}
var uidCache;
var initUid = __esm(() => {
  "use strict";

  uidCache = { default: -1 };
  __name(uid, "uid");
});
