function isIterableWindow(value) {
  return value != null && typeof value == "object" && "iterator" in value;
}
__name(isIterableWindow, "isIterableWindow");
