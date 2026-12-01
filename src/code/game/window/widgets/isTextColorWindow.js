function isTextColorWindow(i) {
  return i != null && typeof i == "object" && "textColor" in i;
}
__name(isTextColorWindow, "isTextColorWindow");
