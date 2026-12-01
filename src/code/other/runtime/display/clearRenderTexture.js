function clearRenderTexture(i) {
  let e = getApplicationRenderer();
  if (e == null) return false;
  let t = new Sprite(Texture.EMPTY);
  try {
    e.render({ container: t, target: i, clear: true });
    return true;
  } finally {
    t.destroy();
  }
}
__name(clearRenderTexture, "clearRenderTexture");
