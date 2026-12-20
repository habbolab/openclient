var PlaneVisualization = class {
  constructor(e, t, geometry) {
    this.geometry = geometry;
    let a = Math.max(0, t);
    for (let i = 0; i < a; i++) this._layers.push(null);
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
  setLayer(e, planeMaterial, r, a, s = 0) {
    return e < 0 || e > this._layers.length
      ? false
      : (this._layers[e]?.dispose(), (this._layers[e] = new PlaneVisualizationLayer(planeMaterial, r, a, s)), true);
  }
  setAnimationLayer(e, t, graphicAssetCollection) {
    return e < 0 || e > this._layers.length
      ? false
      : (this._layers[e]?.dispose(),
        (this._layers[e] = new PlaneVisualizationAnimationLayer(t, graphicAssetCollection)),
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
  render(bitmapData, t, r, vector3d, s, o = 0, d = 0, c = 0, f = 0, l = 0, b = 0, _ = 0) {
    t = Math.max(1, t);
    r = Math.max(1, r);
    if (bitmapData == null || bitmapData.width !== t || bitmapData.height !== r) {
      bitmapData = null;
    }
    this._isCached = true;
    if (bitmapData == null) bitmapData = createNearestRenderTexture(t, r);
    else if (!fillRenderTexture(bitmapData, 16777215, 0)) return null;
    this._cachedBitmapNormal.assign(vector3d);
    for (let i = 0; i < this._layers.length; i++) {
      let p = this._layers[i];
      if (p instanceof PlaneVisualizationLayer) {
        p.render(`${i}`, bitmapData, t, r, vector3d, s, o, d);
      } else {
        if (p instanceof PlaneVisualizationAnimationLayer) {
          p.render(bitmapData, t, r, vector3d, o, d, c, f, l, b, _);
        }
      }
    }
    return bitmapData;
  }
};
