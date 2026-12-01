function drawTextureToRenderTexture(i, e, t, r, a = 1, s = 1) {
  let o = getApplicationRenderer();
  if (o == null) return false;
  forceNearestScaleMode(i);
  forceNearestScaleMode(e);
  let d = new Sprite(e);
  d.position.set(t, r);
  d.scale.set(a, s);
  try {
    o.render({ container: d, target: i, clear: false });
    return true;
  } finally {
    d.destroy();
  }
}
__name(drawTextureToRenderTexture, "drawTextureToRenderTexture");
