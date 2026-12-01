function fillRenderTexture(i, e, t = 1) {
  let r = getApplicationRenderer();
  if (r == null) return false;
  let a = new Sprite(Texture.WHITE);
  a.tint = e >>> 0;
  a.alpha = t;
  a.width = i.width;
  a.height = i.height;
  try {
    r.render({ container: a, target: i, clear: true });
    return true;
  } finally {
    a.destroy();
  }
}
__name(fillRenderTexture, "fillRenderTexture");
