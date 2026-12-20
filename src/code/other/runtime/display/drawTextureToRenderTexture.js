function drawTextureToRenderTexture(i, e, t, r, a = 1, s = 1) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer == null) return false;
  forceNearestScaleMode(i);
  forceNearestScaleMode(e);
  let sprite = new Sprite(e);
  sprite.position.set(t, r);
  sprite.scale.set(a, s);
  try {
    applicationRenderer.render({ container: sprite, target: i, clear: false });
    return true;
  } finally {
    sprite.destroy();
  }
}
__name(drawTextureToRenderTexture, "drawTextureToRenderTexture");
