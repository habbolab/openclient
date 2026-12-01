function isRegionWindow(i) {
  if (i === null) return false;
  let e = i;
  return typeof e.addChild == "function" && typeof e.addEventListener == "function";
}
__name(isRegionWindow, "isRegionWindow_");
