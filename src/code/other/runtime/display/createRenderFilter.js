function createRenderFilter(filter, alphaSource) {
  if (filter instanceof FlashDropShadowFilter && isPlainDropShadow(filter)) {
    let angleRadians = (filter.angle * Math.PI) / 180;
    return new RenderDropShadowFilter({
      offset: { x: Math.cos(angleRadians) * filter.distance, y: Math.sin(angleRadians) * filter.distance },
      color: filter.color & 16777215,
      alpha: Math.max(0, Math.min(1, filter.alpha)),
      shadowOnly: filter.hideObject,
      blur: 0,
      quality: 1,
      pixelSize: 0,
      resolution: 1,
    });
  }
  return filter instanceof FlashColorMatrixFilter
    ? createColorMatrixRenderFilter(filter.matrix)
    : filter instanceof GlowFilter
      ? new GlowRenderFilter(filter, alphaSource)
      : null;
}
__name(createRenderFilter, "createRenderFilter");
