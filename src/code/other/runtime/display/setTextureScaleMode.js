function setTextureScaleMode(i, e) {
  let source = i?.source;
  if (source == null) return;
  let r = source.scaleMode !== e || (source.style != null && source.style.scaleMode !== e);
  source.scaleMode = e;
  if (source.style != null) {
    source.style.scaleMode = e;
    if (r) {
      source.style.update?.();
    }
  }
}
__name(setTextureScaleMode, "setTextureScaleMode");
