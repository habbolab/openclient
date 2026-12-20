var PlaneMaskManager = class {
  static {
    __name(this, "PlaneMaskManager");
  }
  _assetCollection = null;
  _masks = new Map();
  _data = null;
  get data() {
    return this._data;
  }
  dispose() {
    for (let e of this._masks.values()) e.dispose();
    this._masks.clear();
    this._assetCollection = null;
    this._data = null;
  }
  initialize(data) {
    this._data = data;
  }
  initializeAssetCollection(assetCollection) {
    if (!(this._data == null || assetCollection == null)) {
      this._assetCollection = assetCollection;
      this.parseMasks(this._data, assetCollection);
    }
  }
  updateMask(bitmapData, t, r, vector3d, s, o) {
    let graphicAsset = this._masks.get(t)?.getGraphicAsset(r, vector3d) ?? null;
    let nativeTexture = graphicAsset?.nativeTexture ?? graphicAsset?.asset?.content?.texture ?? null;
    if (nativeTexture == null) return true;
    let flashMatrix = new FlashMatrix();
    let b = graphicAsset?.flipH ? -1 : 1;
    let _ = graphicAsset?.flipV ? -1 : 1;
    let u = graphicAsset?.flipH ? nativeTexture.width : 0;
    let p = graphicAsset?.flipV ? nativeTexture.height : 0;
    flashMatrix.scale(b, _);
    flashMatrix.translate(
      Math.trunc(s) + (graphicAsset?.offsetX ?? 0) + u,
      Math.trunc(o) + (graphicAsset?.offsetY ?? 0) + p,
    );
    let sprite = new Sprite(nativeTexture);
    sprite.setFromMatrix(
      new Matrix(flashMatrix.a, flashMatrix.b, flashMatrix.c, flashMatrix.d, flashMatrix.tx, flashMatrix.ty),
    );
    renderContainerToTexture(bitmapData, sprite, false);
    sprite.destroy();
    return true;
  }
  getMask(e) {
    return this._masks.get(e) ?? null;
  }
  parseMasks(e, graphicAssetCollection) {
    for (let r of e.child("mask").toArray()) {
      if (typeof r != "object" || r == null || !XMLValidator.checkRequiredAttributes(r, ["id"])) continue;
      let a = r;
      let s = String(a.attribute("id") ?? "");
      if (this._masks.has(s)) continue;
      let planeMask = new PlaneMask();
      for (let d of a.child("maskVisualization").toArray()) {
        if (typeof d != "object" || d == null || !XMLValidator.checkRequiredAttributes(d, ["size"])) continue;
        let c = d;
        let f = Number.parseInt(String(c.attribute("size") ?? "0"), 10);
        let maskVisualization = planeMask.createMaskVisualization(f);
        if (maskVisualization == null) continue;
        let b = this.parseMaskBitmaps(c.child("bitmap").toArray(), maskVisualization, graphicAssetCollection);
        if (b != null) {
          planeMask.setAssetName(f, b);
        }
      }
      this._masks.set(s, planeMask);
    }
  }
  parseMaskBitmaps(e, planeMaskVisualization, graphicAssetCollection) {
    let a = null;
    for (let s of e) {
      if (typeof s != "object" || s == null || !XMLValidator.checkRequiredAttributes(s, ["assetName"])) continue;
      let o = s;
      let d = this.parseNumberAttribute(o, "normalMinX", PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE);
      let c = this.parseNumberAttribute(o, "normalMaxX", PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE);
      let f = this.parseNumberAttribute(o, "normalMinY", PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE);
      let l = this.parseNumberAttribute(o, "normalMaxY", PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE);
      let b = String(o.attribute("assetName") ?? "");
      let asset = graphicAssetCollection.getAsset(b);
      if (asset != null) {
        if (!asset.flipH) {
          a = b;
        }
        planeMaskVisualization.addBitmap(asset, d, c, f, l);
      }
    }
    return a;
  }
  parseNumberAttribute(e, t, r) {
    let a = String(e.attribute(t) ?? "");
    return a.length > 0 ? Number.parseFloat(a) : r;
  }
};
