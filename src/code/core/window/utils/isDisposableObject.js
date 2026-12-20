function isDisposableObject(value) {
  return typeof value == "object" && value !== null && "dispose" in value && typeof value.dispose == "function";
}
__name(isDisposableObject, "isDisposableObject");
