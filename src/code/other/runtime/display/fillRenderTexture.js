function fillRenderTexture(renderTexture, color, alpha = 1) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer == null) return false;
  let sprite = new Sprite(Texture.WHITE);
  sprite.tint = color >>> 0;
  sprite.alpha = alpha;
  sprite.width = renderTexture.width;
  sprite.height = renderTexture.height;
  try {
    applicationRenderer.render({ container: sprite, target: renderTexture, clear: true });
    return true;
  } finally {
    sprite.destroy();
  }
}
__name(fillRenderTexture, "fillRenderTexture");
