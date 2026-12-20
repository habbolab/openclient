function renderFiltersToTarget(texture, filters, target) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer?.render == null || applicationRenderer.name === "canvas" || filters.length === 0)
    return false;
  for (let filterIndex = 0; filterIndex < filters.length; filterIndex++) {
    let renderFilter = createRenderFilter(filters[filterIndex]);
    if (renderFilter == null) return false;
    let sprite = new Sprite(texture);
    sprite.filters = [renderFilter];
    try {
      applicationRenderer.render({ container: sprite, target, clear: filterIndex === 0 });
    } finally {
      sprite.destroy();
      renderFilter.destroy();
    }
  }
  return true;
}
__name(renderFiltersToTarget, "renderFiltersToTarget");
function renderFilteredCanvas(texture, filters, alpha = 1, trackDisplayAlpha = true) {
  if (filters.length === 0) return null;
  let applicationRenderer = getApplicationRenderer();
  if (
    applicationRenderer?.extract == null ||
    applicationRenderer?.render == null ||
    applicationRenderer.name === "canvas"
  )
    return null;
  let renderFilters = [];
  let ownedFilters = [];
  let { filterPaddingX: paddingX, filterPaddingY: paddingY } = measureFilterPadding(filters);
  let sprite = null;
  let alphaSource = { getGlobalAlpha: __name(() => sprite?.getGlobalAlpha() ?? alpha, "getGlobalAlpha") };
  for (let filter of filters) {
    let renderFilter = createRenderFilter(filter, trackDisplayAlpha ? alphaSource : void 0);
    if (renderFilter instanceof FilterExport) {
      renderFilters.push(renderFilter);
      ownedFilters.push(renderFilter);
      continue;
    }
    if (isRenderFilter(filter)) {
      renderFilters.push(filter);
      continue;
    }
    for (let ownedFilter of ownedFilters) ownedFilter.destroy();
    return null;
  }
  if (renderFilters.length === 0) return null;
  let renderTexture = null;
  try {
    sprite = new Sprite(texture);
    sprite.position.set(paddingX, paddingY);
    sprite.alpha = Math.max(0, Math.min(1, alpha));
    sprite.filters = renderFilters;
    if (trackDisplayAlpha)
      for (let appliedFilter of renderFilters) appliedFilter.habboUpdateDisplayAlpha?.(sprite.alpha);
    renderTexture = RenderTexture.create({
      width: Math.max(1, Math.round(texture.orig.width) + paddingX * 2),
      height: Math.max(1, Math.round(texture.orig.height) + paddingY * 2),
      resolution: texture.source.resolution,
    });
    applicationRenderer.render({ container: sprite, target: renderTexture, clear: true });
    return extractCanvas(applicationRenderer, {
      target: renderTexture,
      resolution: 1,
      antialias: false,
      clearColor: "#00000000",
    });
  } finally {
    sprite?.destroy();
    renderTexture?.destroy(true);
    for (let ownedFilter of ownedFilters) ownedFilter.destroy();
  }
}
__name(renderFilteredCanvas, "renderFilteredCanvas");
function measureFilterPadding(filters) {
  let paddingX = 0;
  let paddingY = 0;
  for (let filter of filters) {
    if (filter instanceof FlashDropShadowFilter && isPlainDropShadow(filter)) {
      let angleRadians = (filter.angle * Math.PI) / 180;
      paddingX += Math.ceil(Math.abs(Math.cos(angleRadians) * filter.distance));
      paddingY += Math.ceil(Math.abs(Math.sin(angleRadians) * filter.distance));
      continue;
    }
    if (filter instanceof GlowFilter) {
      let blurFilter = new BlurFilter(filter.blurX, filter.blurY, filter.quality);
      paddingX += Math.ceil(Math.max(0, blurFilter.blurX - 1) / 2) * blurFilter.quality;
      paddingY += Math.ceil(Math.max(0, blurFilter.blurY - 1) / 2) * blurFilter.quality;
      continue;
    }
    if (isRenderFilter(filter)) {
      let filterPadding = Number(filter.padding ?? 0);
      if (Number.isFinite(filterPadding) && filterPadding > 0) {
        let roundedPadding = Math.ceil(filterPadding);
        paddingX += roundedPadding;
        paddingY += roundedPadding;
      }
    }
  }
  return { filterPaddingX: paddingX, filterPaddingY: paddingY };
}
__name(measureFilterPadding, "measureFilterPadding");
