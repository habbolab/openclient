function clearRenderTexture(target) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer == null) return false;
  let sprite = new Sprite(Texture.EMPTY);
  try {
    applicationRenderer.render({ container: sprite, target, clear: true });
    return true;
  } finally {
    sprite.destroy();
  }
}
__name(clearRenderTexture, "clearRenderTexture");
