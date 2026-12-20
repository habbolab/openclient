var ignoredTextureStyleWarned = false;
function warnIgnoredTextureStyle(i) {
  if (ignoredTextureStyleWarned) return;
  let pixiTextureStyle = new PixiTextureStyle({ scaleMode: i.scaleMode });
  if (i._resourceId !== pixiTextureStyle._resourceId) {
    ignoredTextureStyleWarned = true;
    warn("Text textureStyle: only scaleMode is applied to a text texture, the other fields are ignored");
  }
}
__name(warnIgnoredTextureStyle, "warnIgnoredTextureStyle");
initExtensions();
initExtensions();
initGCManagedHash();
initUpdateQuadBounds();
function updateTextBounds(i, e) {
  let { texture: t, bounds: r } = i;
  let a = e._style._getFinalPadding();
  updateQuadBounds(r, e._anchor, t);
  let s = e._anchor._x * a * 2;
  let o = e._anchor._y * a * 2;
  r.minX -= a - s;
  r.minY -= a - o;
  r.maxX -= a - s;
  r.maxY -= a - o;
}
__name(updateTextBounds, "updateTextBounds");
initBatchableSprite();
