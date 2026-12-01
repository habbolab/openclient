function setTextureScaleMode(i, e) {
  let t = i?.source;
  if (t == null) return;
  let r = t.scaleMode !== e || (t.style != null && t.style.scaleMode !== e);
  t.scaleMode = e;
  if (t.style != null) {
    t.style.scaleMode = e;
    if (r) {
      t.style.update?.();
    }
  }
}
__name(setTextureScaleMode, "setTextureScaleMode");
