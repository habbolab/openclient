function isSelectorWindow(i) {
  if (i == null) return false;
  let e = i;
  return (
    typeof e.getSelected == "function" && typeof e.setSelected == "function" && typeof e.addSelectable == "function"
  );
}
__name(isSelectorWindow, "isSelectorWindow_");
function isCheckBoxWindow(i) {
  return WindowTypeGuards.isCheckBoxWindow(i);
}
__name(isCheckBoxWindow, "isCheckBoxWindow_");
