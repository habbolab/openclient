function isWebKit(versionRange) {
  let { userAgent: navigator } = DOMAdapter.get().getNavigator();
  if (!/AppleWebKit\//.test(navigator) || /Chrome\/|Chromium\//.test(navigator)) return false;
  if (!versionRange) return true;
  let version = /Version\/([\d.]+)/.exec(navigator)?.[1];
  return version
    ? !(
        (versionRange.from && compareVersions(version, versionRange.from) < 0) ||
        (versionRange.before && compareVersions(version, versionRange.before) >= 0)
      )
    : true;
}
function compareVersions(versionA, versionB) {
  let partsA = versionA.split(".");
  let partsB = versionB.split(".");
  for (let i = 0; i < Math.max(partsA.length, partsB.length); i++) {
    let diff = (parseInt(partsA[i], 10) || 0) - (parseInt(partsB[i], 10) || 0);
    if (diff) return diff;
  }
  return 0;
}
var IsWebKitModule = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(isWebKit, "isWebKit");
  __name(compareVersions, "compareVersions");
});
