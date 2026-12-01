function isItemListWindow(i) {
  if (i === null) return false;
  let e = i;
  return (
    typeof e.addListItem == "function" &&
    typeof e.getListItemAt == "function" &&
    typeof e.removeListItemAt == "function"
  );
}
__name(isItemListWindow, "isItemListWindow_");
