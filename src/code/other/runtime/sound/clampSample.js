function clampSample(i) {
  return i < -1 ? -1 : i > 1 ? 1 : i;
}
__name(clampSample, "clampSample");
