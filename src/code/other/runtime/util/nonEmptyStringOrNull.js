function nonEmptyStringOrNull(i) {
  return typeof i != "string" || i === "" ? null : i;
}
__name(nonEmptyStringOrNull, "nonEmptyStringOrNull");
