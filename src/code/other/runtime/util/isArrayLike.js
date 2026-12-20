function isArrayLike(value) {
  return typeof value == "object" && value != null && "length" in value;
}
__name(isArrayLike, "isArrayLike");
