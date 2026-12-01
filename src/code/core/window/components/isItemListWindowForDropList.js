function isItemListWindowForDropList(i) {
  if (i === null) return false;
  let e = i;
  return typeof e.addListItem == "function" && typeof e.getListItemAt == "function";
}
__name(isItemListWindowForDropList, "isItemListWindow_");
