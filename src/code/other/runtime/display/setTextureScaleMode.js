function setTextureScaleMode(texture, scaleMode) {
  let source = texture?.source;
  if (source == null) return;
  let changed = source.scaleMode !== scaleMode || (source.style != null && source.style.scaleMode !== scaleMode);
  source.scaleMode = scaleMode;
  if (source.style != null) {
    source.style.scaleMode = scaleMode;
    if (changed) {
      source.style.update?.();
    }
  }
}
__name(setTextureScaleMode, "setTextureScaleMode");
