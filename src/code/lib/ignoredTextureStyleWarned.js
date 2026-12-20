var ignoredTextureStyleWarned = false;
function warnIgnoredTextureStyle(textureStyle) {
  if (ignoredTextureStyleWarned) return;
  let pixiTextureStyle = new PixiTextureStyle({ scaleMode: textureStyle.scaleMode });
  if (textureStyle._resourceId !== pixiTextureStyle._resourceId) {
    ignoredTextureStyleWarned = true;
    warn("Text textureStyle: only scaleMode is applied to a text texture, the other fields are ignored");
  }
}
__name(warnIgnoredTextureStyle, "warnIgnoredTextureStyle");
initExtensions();
initExtensions();
initGCManagedHash();
initUpdateQuadBounds();
function updateTextBounds(gpuText, text) {
  let { texture, bounds } = gpuText;
  let padding = text._style._getFinalPadding();
  updateQuadBounds(bounds, text._anchor, texture);
  let offsetX = text._anchor._x * padding * 2;
  let offsetY = text._anchor._y * padding * 2;
  bounds.minX -= padding - offsetX;
  bounds.minY -= padding - offsetY;
  bounds.maxX -= padding - offsetX;
  bounds.maxY -= padding - offsetY;
}
__name(updateTextBounds, "updateTextBounds");
initBatchableSprite();
