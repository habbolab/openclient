var PlaneVisualization = class {
  constructor(e, t, r) {
    this.geometry = r;
    let a = Math.max(0, t);
    for (let s = 0; s < a; s++) this._layers.push(null);
  }
  static {
    __name(this, "PlaneVisualization");
  }
  _layers = [];
  _cachedBitmapNormal = new Vector3d();
  _isCached = false;
  _hasAnimationLayers = false;
  get hasAnimationLayers() {
    return this._hasAnimationLayers;
  }
  dispose() {
    for (let e of this._layers) e?.dispose();
    this._layers = [];
  }
  clearCache() {
    if (this._isCached) {
      this._cachedBitmapNormal.assign(new Vector3d());
      for (let e of this._layers) e?.clearCache();
      this._isCached = false;
    }
  }
  setLayer(e, t, r, a, s = 0) {
    return e < 0 || e > this._layers.length
      ? false
      : (this._layers[e]?.dispose(), (this._layers[e] = new PlaneVisualizationLayer(t, r, a, s)), true);
  }
  setAnimationLayer(e, t, r) {
    return e < 0 || e > this._layers.length
      ? false
      : (this._layers[e]?.dispose(),
        (this._layers[e] = new PlaneVisualizationAnimationLayer(t, r)),
        (this._hasAnimationLayers = true),
        true);
  }
  getLayers() {
    return this._layers;
  }
  isStaticForNormal(e, t) {
    return (
      !this._hasAnimationLayers &&
      this._layers.every((r) =>
        r == null
          ? true
          : r instanceof PlaneVisualizationLayer
            ? !t || (r.getMaterial()?.getMaterialCellMatrix(e)?.isStatic ?? true)
            : false,
      )
    );
  }
  render(e, t, r, a, s, o = 0, d = 0, c = 0, f = 0, l = 0, b = 0, _ = 0) {
    t = Math.max(1, t);
    r = Math.max(1, r);
    if (e == null || e.width !== t || e.height !== r) {
      e = null;
    }
    this._isCached = true;
    if (e == null) e = createNearestRenderTexture(t, r);
    else if (!fillRenderTexture(e, 16777215, 0)) return null;
    this._cachedBitmapNormal.assign(a);
    for (let u = 0; u < this._layers.length; u++) {
      let p = this._layers[u];
      if (p instanceof PlaneVisualizationLayer) {
        p.render(`${u}`, e, t, r, a, s, o, d);
      } else {
        if (p instanceof PlaneVisualizationAnimationLayer) {
          p.render(e, t, r, a, o, d, c, f, l, b, _);
        }
      }
    }
    return e;
  }
};
