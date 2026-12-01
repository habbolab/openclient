function readIsReadyFlagForEffects(i) {
  return i != null && typeof i == "object" && "isReady" in i ? !!i.isReady : false;
}
__name(readIsReadyFlagForEffects, "readIsReadyFlag");
