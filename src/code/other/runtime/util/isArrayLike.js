function isArrayLike(i) {
  return typeof i == "object" && i != null && "length" in i;
}
__name(isArrayLike, "isArrayLike");
