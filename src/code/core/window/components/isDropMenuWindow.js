function isDropMenuWindow(i) {
  if (i === null) return false;
  let e = i;
  return typeof e.openMenu == "function" && "selection" in e;
}
__name(isDropMenuWindow, "isDropMenuWindow_");
