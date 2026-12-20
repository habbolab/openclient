function renderFiltersToTarget(i, e, target) {
  let applicationRenderer = getApplicationRenderer();
  if (applicationRenderer?.render == null || applicationRenderer.name === "canvas" || e.length === 0) return false;
  for (let a = 0; a < e.length; a++) {
    let renderFilter = createRenderFilter(e[a]);
    if (renderFilter == null) return false;
    let sprite = new Sprite(i);
    sprite.filters = [renderFilter];
    try {
      applicationRenderer.render({ container: sprite, target, clear: a === 0 });
    } finally {
      sprite.destroy();
      renderFilter.destroy();
    }
  }
  return true;
}
__name(renderFiltersToTarget, "renderFiltersToTarget");
function renderFilteredCanvas(i, e, t = 1, r = true) {
  if (e.length === 0) return null;
  let applicationRenderer = getApplicationRenderer();
  if (
    applicationRenderer?.extract == null ||
    applicationRenderer?.render == null ||
    applicationRenderer.name === "canvas"
  )
    return null;
  let o = [];
  let d = [];
  let { filterPaddingX: c, filterPaddingY: f } = measureFilterPadding(e);
  let l = null;
  let b = { getGlobalAlpha: __name(() => l?.getGlobalAlpha() ?? t, "getGlobalAlpha") };
  for (let u of e) {
    let renderFilter = createRenderFilter(u, r ? b : void 0);
    if (renderFilter instanceof FilterExport) {
      o.push(renderFilter);
      d.push(renderFilter);
      continue;
    }
    if (isRenderFilter(u)) {
      o.push(u);
      continue;
    }
    for (let m of d) m.destroy();
    return null;
  }
  if (o.length === 0) return null;
  let _ = null;
  try {
    l = new Sprite(i);
    l.position.set(c, f);
    l.alpha = Math.max(0, Math.min(1, t));
    l.filters = o;
    if (r) for (let u of o) u.habboUpdateDisplayAlpha?.(l.alpha);
    _ = RenderTexture.create({
      width: Math.max(1, Math.round(i.orig.width) + c * 2),
      height: Math.max(1, Math.round(i.orig.height) + f * 2),
      resolution: i.source.resolution,
    });
    applicationRenderer.render({ container: l, target: _, clear: true });
    return extractCanvas(applicationRenderer, { target: _, resolution: 1, antialias: false, clearColor: "#00000000" });
  } finally {
    l?.destroy();
    _?.destroy(true);
    for (let u of d) u.destroy();
  }
}
__name(renderFilteredCanvas, "renderFilteredCanvas");
function measureFilterPadding(i) {
  let e = 0;
  let t = 0;
  for (let r of i) {
    if (r instanceof FlashDropShadowFilter && isPlainDropShadow(r)) {
      let a = (r.angle * Math.PI) / 180;
      e += Math.ceil(Math.abs(Math.cos(a) * r.distance));
      t += Math.ceil(Math.abs(Math.sin(a) * r.distance));
      continue;
    }
    if (r instanceof GlowFilter) {
      let blurFilter = new BlurFilter(r.blurX, r.blurY, r.quality);
      e += Math.ceil(Math.max(0, blurFilter.blurX - 1) / 2) * blurFilter.quality;
      t += Math.ceil(Math.max(0, blurFilter.blurY - 1) / 2) * blurFilter.quality;
      continue;
    }
    if (isRenderFilter(r)) {
      let a = Number(r.padding ?? 0);
      if (Number.isFinite(a) && a > 0) {
        let s = Math.ceil(a);
        e += s;
        t += s;
      }
    }
  }
  return { filterPaddingX: e, filterPaddingY: t };
}
__name(measureFilterPadding, "measureFilterPadding");
