function isSelectorWindowForSelectableButton(window) {
  return window != null && "getSelected" in window && "setSelected" in window;
}
__name(isSelectorWindowForSelectableButton, "isSelectorWindow_");
