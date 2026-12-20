function cloneArgumentValue(value) {
  return value instanceof Map
    ? cloneArgumentMap(value)
    : Array.isArray(value)
      ? value.map((item) => cloneArgumentValue(item))
      : value != null && typeof value == "object"
        ? { ...value }
        : value;
}
__name(cloneArgumentValue, "cloneArgumentValue");
