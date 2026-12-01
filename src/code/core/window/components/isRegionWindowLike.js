function isRegionWindowLike(i) {
  return i !== null && typeof i.addEventListener == "function";
}
__name(isRegionWindowLike, "isRegionWindow_");
