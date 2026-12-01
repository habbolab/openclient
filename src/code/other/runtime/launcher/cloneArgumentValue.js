function cloneArgumentValue(i) {
  return i instanceof Map
    ? cloneArgumentMap(i)
    : Array.isArray(i)
      ? i.map((e) => cloneArgumentValue(e))
      : i != null && typeof i == "object"
        ? { ...i }
        : i;
}
__name(cloneArgumentValue, "cloneArgumentValue");
