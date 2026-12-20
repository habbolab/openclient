function isRegionWindowLike(window) {
  return window !== null && typeof window.addEventListener == "function";
}
__name(isRegionWindowLike, "isRegionWindow_");
