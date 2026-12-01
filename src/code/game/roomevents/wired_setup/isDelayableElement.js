function isDelayableElement(i) {
  return i == null ? false : typeof i.allowDelaying == "boolean";
}
__name(isDelayableElement, "isDelayableElement");
