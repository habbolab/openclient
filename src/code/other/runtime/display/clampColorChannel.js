function clampColorChannel(value) {
  return Math.max(0, Math.min(255, Math.round(value)));
}
__name(clampColorChannel, "clampColorChannel");
