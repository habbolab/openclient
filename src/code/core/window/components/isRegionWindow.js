function isRegionWindow(window) {
  if (window === null) return false;
  let candidate = window;
  return typeof candidate.addChild == "function" && typeof candidate.addEventListener == "function";
}
__name(isRegionWindow, "isRegionWindow_");
