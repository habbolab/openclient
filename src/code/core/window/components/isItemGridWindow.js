function isItemGridWindow(window) {
  if (window === null) return false;
  let candidate = window;
  return typeof candidate.addGridItem == "function" && typeof candidate.getGridItemAt == "function";
}
__name(isItemGridWindow, "isItemGridWindow_");
