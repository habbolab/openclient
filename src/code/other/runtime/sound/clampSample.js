function clampSample(sample) {
  return sample < -1 ? -1 : sample > 1 ? 1 : sample;
}
__name(clampSample, "clampSample");
