function isAutoRearrangeWindow(i) {
  return i != null && typeof i == "object" && "setAutoRearrange" in i;
}
__name(isAutoRearrangeWindow, "isAutoRearrangeWindow");
