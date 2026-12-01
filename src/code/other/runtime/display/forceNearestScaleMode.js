function forceNearestScaleMode(i) {
  let e = i?.source;
  if (e != null) {
    e.scaleMode = "nearest";
    if (e.style != null) {
      e.style.scaleMode = "nearest";
    }
  }
}
__name(forceNearestScaleMode, "forceNearestScaleMode");
