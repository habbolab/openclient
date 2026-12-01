function isColorLike(i) {
  return ___a.isColorLike(i);
}
function isFillPattern(i) {
  return i instanceof FillPattern;
}
function isFillGradient(i) {
  return i instanceof PixiFillGradient;
}
function isTexture(i) {
  return i instanceof Texture;
}
function handleColorLike(i, e, t) {
  let r = ___a.shared.setValue(e ?? 0);
  i.color = r.toNumber();
  i.alpha = r.alpha === 1 ? t.alpha : r.alpha;
  i.texture = Texture.WHITE;
  return { ...t, ...i };
}
function handleTexture(i, e, t) {
  i.texture = e;
  return { ...t, ...i };
}
function handleFillPattern(i, e, t) {
  i.fill = e;
  i.color = 16777215;
  i.texture = e.texture;
  i.matrix = e.transform;
  i.textureSpace = e.textureSpace;
  return { ...t, ...i };
}
function handleFillGradient(i, e, t) {
  e.buildGradient();
  i.fill = e;
  i.color = 16777215;
  i.texture = e.texture;
  i.matrix = e.transform;
  i.textureSpace = e.textureSpace;
  return { ...t, ...i };
}
function handleFillObject(i, e) {
  let t = { ...e, ...i };
  let r = ___a.shared.setValue(t.color);
  t.alpha *= r.alpha;
  t.color = r.toNumber();
  return t;
}
function toFillStyle(i, e) {
  if (i == null) return null;
  let t = {};
  let r = i;
  return isColorLike(i)
    ? handleColorLike(t, i, e)
    : isTexture(i)
      ? handleTexture(t, i, e)
      : isFillPattern(i)
        ? handleFillPattern(t, i, e)
        : isFillGradient(i)
          ? handleFillGradient(t, i, e)
          : r.fill && isFillPattern(r.fill)
            ? handleFillPattern(r, r.fill, e)
            : r.fill && isFillGradient(r.fill)
              ? handleFillGradient(r, r.fill, e)
              : handleFillObject(r, e);
}
function toStrokeStyle(i, e) {
  let { width: t, alignment: r, miterLimit: a, cap: s, join: o, pixelLine: d, ...c } = e;
  let f = toFillStyle(i, c);
  return f ? { width: t, alignment: r, miterLimit: a, cap: s, join: o, pixelLine: d, ...f } : null;
}
var initToFillStyle = __esm(() => {
  "use strict";

  initColor();
  initTexture();
  initFillGradient();
  initFillPattern();
  __name(isColorLike, "isColorLike");
  __name(isFillPattern, "isFillPattern");
  __name(isFillGradient, "isFillGradient");
  __name(isTexture, "isTexture");
  __name(handleColorLike, "handleColorLike");
  __name(handleTexture, "handleTexture");
  __name(handleFillPattern, "handleFillPattern");
  __name(handleFillGradient, "handleFillGradient");
  __name(handleFillObject, "handleFillObject");
  __name(toFillStyle, "toFillStyle");
  __name(toStrokeStyle, "toStrokeStyle");
});
