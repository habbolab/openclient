function isTextColorWindow(candidate) {
  return candidate != null && typeof candidate == "object" && "textColor" in candidate;
}
__name(isTextColorWindow, "isTextColorWindow");
