function isSelectableWindow(window) {
  if (window == null) return false;
  let candidate = window;
  return (
    typeof candidate.select == "function" && typeof candidate.unselect == "function" && typeof candidate.selector < "u"
  );
}
__name(isSelectableWindow, "isSelectableWindow_");
