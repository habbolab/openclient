function fillRenderTexture(i, e, t = 1) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer == null) return false;
  let sprite = new Sprite(Texture.WHITE);
  sprite.tint = e >>> 0;
  sprite.alpha = t;
  sprite.width = i.width;
  sprite.height = i.height;
  try {
    applicationRenderer.render({ container: sprite, target: i, clear: true });
    return true;
  } finally {
    sprite.destroy();
  }
}
__name(fillRenderTexture, "fillRenderTexture");
