function uid(name = "default") {
  if (uidCache[name] === void 0) {
    uidCache[name] = -1;
  }
  return ++uidCache[name];
}
var uidCache;
var initUid = __esm(() => {
  "use strict";

  uidCache = { default: -1 };
  __name(uid, "uid");
});
