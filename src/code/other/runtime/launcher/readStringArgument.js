function readStringArgument(argumentMap, key) {
  let value = argumentMap.get(key);
  return value == null ? "" : String(value);
}
__name(readStringArgument, "readStringArgument");
