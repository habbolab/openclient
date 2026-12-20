function isInteractiveWindow(windowModel) {
  return "toolTipCaption" in windowModel && "toolTipDelay" in windowModel;
}
__name(isInteractiveWindow, "isInteractiveWindow");
