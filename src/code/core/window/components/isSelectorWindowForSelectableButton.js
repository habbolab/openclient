function isSelectorWindowForSelectableButton(i) {
  return i != null && "getSelected" in i && "setSelected" in i;
}
__name(isSelectorWindowForSelectableButton, "isSelectorWindow_");
