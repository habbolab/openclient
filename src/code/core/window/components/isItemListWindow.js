function isItemListWindow(window) {
  if (window === null) return false;
  let candidate = window;
  return (
    typeof candidate.addListItem == "function" &&
    typeof candidate.getListItemAt == "function" &&
    typeof candidate.removeListItemAt == "function"
  );
}
__name(isItemListWindow, "isItemListWindow_");
