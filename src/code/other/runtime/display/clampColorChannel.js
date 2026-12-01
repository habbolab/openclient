function clampColorChannel(i) {
  return Math.max(0, Math.min(255, Math.round(i)));
}
__name(clampColorChannel, "clampColorChannel");
