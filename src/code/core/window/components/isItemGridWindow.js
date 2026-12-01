function isItemGridWindow(i) {
  if (i === null) return false;
  let e = i;
  return typeof e.addGridItem == "function" && typeof e.getGridItemAt == "function";
}
__name(isItemGridWindow, "isItemGridWindow_");
function isScrollbarWindowForItemGrid(i) {
  if (i === null) return false;
  let e = i;
  return "scrollH" in e && "scrollV" in e && "horizontal" in e;
}
__name(isScrollbarWindowForItemGrid, "isScrollbarWindowForItemGrid");
