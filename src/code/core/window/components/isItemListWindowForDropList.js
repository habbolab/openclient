function isItemListWindowForDropList(window) {
  if (window === null) return false;
  let candidate = window;
  return typeof candidate.addListItem == "function" && typeof candidate.getListItemAt == "function";
}
__name(isItemListWindowForDropList, "isItemListWindow_");
