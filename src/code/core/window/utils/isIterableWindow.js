function isIterableWindow(i) {
  return i != null && typeof i == "object" && "iterator" in i;
}
__name(isIterableWindow, "isIterableWindow");
