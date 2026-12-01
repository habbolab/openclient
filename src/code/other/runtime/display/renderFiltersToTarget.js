function renderFiltersToTarget(i, e, t) {
  let r = getApplicationRenderer();
  if (r?.render == null || r.name === "canvas" || e.length === 0) return false;
  for (let a = 0; a < e.length; a++) {
    let s = createRenderFilter(e[a]);
    if (s == null) return false;
    let o = new Sprite(i);
    o.filters = [s];
    try {
      r.render({ container: o, target: t, clear: a === 0 });
    } finally {
      o.destroy();
      s.destroy();
    }
  }
  return true;
}
__name(renderFiltersToTarget, "renderFiltersToTarget");
function renderFilteredCanvas(i, e, t = 1, r = true) {
  if (e.length === 0) return null;
  let a = getApplicationRenderer();
  if (a?.extract == null || a?.render == null || a.name === "canvas") return null;
  let o = [];
  let d = [];
  let { filterPaddingX: c, filterPaddingY: f } = measureFilterPadding(e);
  let l = null;
  let b = { getGlobalAlpha: __name(() => l?.getGlobalAlpha() ?? t, "getGlobalAlpha") };
  for (let u of e) {
    let p = createRenderFilter(u, r ? b : void 0);
    if (p instanceof FilterExport) {
      o.push(p);
      d.push(p);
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
    a.render({ container: l, target: _, clear: true });
    return extractCanvas(a, { target: _, resolution: 1, antialias: false, clearColor: "#00000000" });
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
      let a = new BlurFilter(r.blurX, r.blurY, r.quality);
      e += Math.ceil(Math.max(0, a.blurX - 1) / 2) * a.quality;
      t += Math.ceil(Math.max(0, a.blurY - 1) / 2) * a.quality;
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
