function isDisposableObject(i) {
  return typeof i == "object" && i !== null && "dispose" in i && typeof i.dispose == "function";
}
__name(isDisposableObject, "isDisposableObject");
