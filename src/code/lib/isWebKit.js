function isWebKit(i) {
  let { userAgent: navigator } = DOMAdapter.get().getNavigator();
  if (!/AppleWebKit\//.test(navigator) || /Chrome\/|Chromium\//.test(navigator)) return false;
  if (!i) return true;
  let t = /Version\/([\d.]+)/.exec(navigator)?.[1];
  return t ? !((i.from && compareVersions(t, i.from) < 0) || (i.before && compareVersions(t, i.before) >= 0)) : true;
}
function compareVersions(i, e) {
  let t = i.split(".");
  let r = e.split(".");
  for (let i = 0; i < Math.max(t.length, r.length); i++) {
    let n = (parseInt(t[i], 10) || 0) - (parseInt(r[i], 10) || 0);
    if (n) return n;
  }
  return 0;
}
var __cat = __esm(() => {
  "use strict";

  initDOMAdapter();
  __name(isWebKit, "isWebKit");
  __name(compareVersions, "compareVersions");
});
