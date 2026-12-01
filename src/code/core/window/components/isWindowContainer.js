function isWindowContainer(i) {
  if (i === null) return false;
  let e = i;
  return typeof e.getChildAt == "function" && typeof e.numChildren == "number" && "iterator" in e;
}
__name(isWindowContainer, "isWindowContainer_");
function isDesktopWindow(i) {
  return i === null ? false : typeof i.getActiveWindow == "function";
}
__name(isDesktopWindow, "isDesktopWindow");
