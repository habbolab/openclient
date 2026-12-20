function drawTextureToRenderTexture(renderTexture, texture, x, y, scaleX = 1, scaleY = 1) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer == null) return false;
  forceNearestScaleMode(renderTexture);
  forceNearestScaleMode(texture);
  let sprite = new Sprite(texture);
  sprite.position.set(x, y);
  sprite.scale.set(scaleX, scaleY);
  try {
    applicationRenderer.render({ container: sprite, target: renderTexture, clear: false });
    return true;
  } finally {
    sprite.destroy();
  }
}
__name(drawTextureToRenderTexture, "drawTextureToRenderTexture");
