function isSelectorWindow(window) {
  if (window == null) return false;
  let candidate = window;
  return (
    typeof candidate.getSelected == "function" &&
    typeof candidate.setSelected == "function" &&
    typeof candidate.addSelectable == "function"
  );
}
__name(isSelectorWindow, "isSelectorWindow_");
function isCheckBoxWindow(window) {
  return WindowTypeGuards.isCheckBoxWindow(window);
}
__name(isCheckBoxWindow, "isCheckBoxWindow_");
