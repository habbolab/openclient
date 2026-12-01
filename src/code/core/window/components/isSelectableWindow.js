function isSelectableWindow(i) {
  if (i == null) return false;
  let e = i;
  return typeof e.select == "function" && typeof e.unselect == "function" && typeof e.selector < "u";
}
__name(isSelectableWindow, "isSelectableWindow_");
