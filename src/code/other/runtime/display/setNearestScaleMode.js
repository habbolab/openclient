function setNearestScaleMode(i) {
  let source = i?.source;
  if (source != null) {
    source.scaleMode = "nearest";
    if (source.style != null) {
      source.style.scaleMode = "nearest";
    }
  }
}
__name(setNearestScaleMode, "setNearestScaleMode");
