function isDelayableElement(element) {
  return element == null ? false : typeof element.allowDelaying == "boolean";
}
__name(isDelayableElement, "isDelayableElement");
