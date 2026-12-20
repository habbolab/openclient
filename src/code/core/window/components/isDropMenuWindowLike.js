function isDropMenuWindowLike(window) {
  if (window === null) return false;
  let candidate = window;
  return typeof candidate.openMenu == "function" && "selection" in candidate;
}
__name(isDropMenuWindowLike, "isDropMenuWindow_");
