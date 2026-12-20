function readIsReadyFlag(value) {
  return value != null && typeof value == "object" && "isReady" in value ? !!value.isReady : false;
}
__name(readIsReadyFlag, "readIsReadyFlag");
