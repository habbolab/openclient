function forceNearestScaleMode(i) {
  let source = i?.source;
  if (source != null) {
    source.scaleMode = "nearest";
    if (source.style != null) {
      source.style.scaleMode = "nearest";
    }
  }
}
__name(forceNearestScaleMode, "forceNearestScaleMode");
