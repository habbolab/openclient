function isColorLike(value) {
  return ColorClass.isColorLike(value);
}
function isFillPattern(value) {
  return value instanceof FillPattern;
}
function isFillGradient(value) {
  return value instanceof PixiFillGradient;
}
function isTexture(value) {
  return value instanceof Texture;
}
function handleColorLike(style, color, defaults) {
  let colorValue = ColorClass.shared.setValue(color ?? 0);
  style.color = colorValue.toNumber();
  style.alpha = colorValue.alpha === 1 ? defaults.alpha : colorValue.alpha;
  style.texture = Texture.WHITE;
  return { ...defaults, ...style };
}
function handleTexture(style, texture, defaults) {
  style.texture = texture;
  return { ...defaults, ...style };
}
function handleFillPattern(style, fill, defaults) {
  style.fill = fill;
  style.color = 16777215;
  style.texture = fill.texture;
  style.matrix = fill.transform;
  style.textureSpace = fill.textureSpace;
  return { ...defaults, ...style };
}
function handleFillGradient(style, fill, defaults) {
  fill.buildGradient();
  style.fill = fill;
  style.color = 16777215;
  style.texture = fill.texture;
  style.matrix = fill.transform;
  style.textureSpace = fill.textureSpace;
  return { ...defaults, ...style };
}
function handleFillObject(style, defaults) {
  let merged = { ...defaults, ...style };
  let colorValue = ColorClass.shared.setValue(merged.color);
  merged.alpha *= colorValue.alpha;
  merged.color = colorValue.toNumber();
  return merged;
}
function toFillStyle(value, defaults) {
  if (value == null) return null;
  let style = {};
  let styleSource = value;
  return isColorLike(value)
    ? handleColorLike(style, value, defaults)
    : isTexture(value)
      ? handleTexture(style, value, defaults)
      : isFillPattern(value)
        ? handleFillPattern(style, value, defaults)
        : isFillGradient(value)
          ? handleFillGradient(style, value, defaults)
          : styleSource.fill && isFillPattern(styleSource.fill)
            ? handleFillPattern(styleSource, styleSource.fill, defaults)
            : styleSource.fill && isFillGradient(styleSource.fill)
              ? handleFillGradient(styleSource, styleSource.fill, defaults)
              : handleFillObject(styleSource, defaults);
}
function toStrokeStyle(value, defaults) {
  let { width, alignment, miterLimit, cap, join, pixelLine, ...fillDefaults } = defaults;
  let fillStyle = toFillStyle(value, fillDefaults);
  return fillStyle ? { width, alignment, miterLimit, cap, join, pixelLine, ...fillStyle } : null;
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
