function nonEmptyStringOrNull(value) {
  return typeof value != "string" || value === "" ? null : value;
}
__name(nonEmptyStringOrNull, "nonEmptyStringOrNull");
