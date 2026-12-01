function createRenderFilter(i, e) {
  if (i instanceof FlashDropShadowFilter && isPlainDropShadow(i)) {
    let t = (i.angle * Math.PI) / 180;
    return new RenderDropShadowFilter({
      offset: { x: Math.cos(t) * i.distance, y: Math.sin(t) * i.distance },
      color: i.color & 16777215,
      alpha: Math.max(0, Math.min(1, i.alpha)),
      shadowOnly: i.hideObject,
      blur: 0,
      quality: 1,
      pixelSize: 0,
      resolution: 1,
    });
  }
  return i instanceof FlashColorMatrixFilter
    ? createColorMatrixRenderFilter(i.matrix)
    : i instanceof GlowFilter
      ? new GlowRenderFilter(i, e)
      : null;
}
__name(createRenderFilter, "createRenderFilter");
