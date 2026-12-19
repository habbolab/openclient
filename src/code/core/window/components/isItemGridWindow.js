function isItemGridWindow(i) {
  if (i === null) return false;
  let e = i;
  return typeof e.addGridItem == "function" && typeof e.getGridItemAt == "function";
}
__name(isItemGridWindow, "isItemGridWindow_");
