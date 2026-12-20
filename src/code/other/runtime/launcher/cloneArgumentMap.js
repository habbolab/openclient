function cloneArgumentMap(argumentMap) {
  return new Map(Array.from(argumentMap.entries(), ([key, value]) => [key, cloneArgumentValue(value)]));
}
__name(cloneArgumentMap, "cloneArgumentMap");
