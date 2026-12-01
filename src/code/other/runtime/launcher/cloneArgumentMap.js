function cloneArgumentMap(i) {
  return new Map(Array.from(i.entries(), ([e, t]) => [e, cloneArgumentValue(t)]));
}
__name(cloneArgumentMap, "cloneArgumentMap");
