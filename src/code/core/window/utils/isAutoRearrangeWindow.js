function isAutoRearrangeWindow(value) {
  return value != null && typeof value == "object" && "setAutoRearrange" in value;
}
__name(isAutoRearrangeWindow, "isAutoRearrangeWindow");
