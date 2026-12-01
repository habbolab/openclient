function isItemListWindowForScrollableList(i) {
  if (i === null) return false;
  let e = i;
  return typeof e.addListItem == "function" && typeof e.getListItemAt == "function";
}
__name(isItemListWindowForScrollableList, "isItemListWindow_");
function isScrollbarWindowForItemList(i) {
  if (i === null) return false;
  let e = i;
  return "scrollH" in e && "scrollV" in e && "horizontal" in e;
}
__name(isScrollbarWindowForItemList, "isScrollbarWindowForItemGrid");
