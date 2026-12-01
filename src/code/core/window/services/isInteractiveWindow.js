function isInteractiveWindow(i) {
  return "toolTipCaption" in i && "toolTipDelay" in i;
}
__name(isInteractiveWindow, "isInteractiveWindow");
