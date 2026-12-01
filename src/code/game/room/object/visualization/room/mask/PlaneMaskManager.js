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
  initialize(e) {
    this._data = e;
  }
  initializeAssetCollection(e) {
    if (!(this._data == null || e == null)) {
      this._assetCollection = e;
      this.parseMasks(this._data, e);
    }
  }
  updateMask(e, t, r, a, s, o) {
    let c = this._masks.get(t)?.getGraphicAsset(r, a) ?? null;
    let f = c?.nativeTexture ?? c?.asset?.content?.texture ?? null;
    if (f == null) return true;
    let l = new FlashMatrix();
    let b = c?.flipH ? -1 : 1;
    let _ = c?.flipV ? -1 : 1;
    let u = c?.flipH ? f.width : 0;
    let p = c?.flipV ? f.height : 0;
    l.scale(b, _);
    l.translate(Math.trunc(s) + (c?.offsetX ?? 0) + u, Math.trunc(o) + (c?.offsetY ?? 0) + p);
    let m = new Sprite(f);
    m.setFromMatrix(new Matrix(l.a, l.b, l.c, l.d, l.tx, l.ty));
    renderContainerToTexture(e, m, false);
    m.destroy();
    return true;
  }
  getMask(e) {
    return this._masks.get(e) ?? null;
  }
  parseMasks(e, t) {
    for (let r of e.child("mask").toArray()) {
      if (typeof r != "object" || r == null || !XMLValidator.checkRequiredAttributes(r, ["id"])) continue;
      let a = r;
      let s = String(a.attribute("id") ?? "");
      if (this._masks.has(s)) continue;
      let o = new PlaneMask();
      for (let d of a.child("maskVisualization").toArray()) {
        if (typeof d != "object" || d == null || !XMLValidator.checkRequiredAttributes(d, ["size"])) continue;
        let c = d;
        let f = Number.parseInt(String(c.attribute("size") ?? "0"), 10);
        let l = o.createMaskVisualization(f);
        if (l == null) continue;
        let b = this.parseMaskBitmaps(c.child("bitmap").toArray(), l, t);
        if (b != null) {
          o.setAssetName(f, b);
        }
      }
      this._masks.set(s, o);
    }
  }
  parseMaskBitmaps(e, t, r) {
    let a = null;
    for (let s of e) {
      if (typeof s != "object" || s == null || !XMLValidator.checkRequiredAttributes(s, ["assetName"])) continue;
      let o = s;
      let d = this.parseNumberAttribute(o, "normalMinX", PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE);
      let c = this.parseNumberAttribute(o, "normalMaxX", PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE);
      let f = this.parseNumberAttribute(o, "normalMinY", PlaneMaskVisualization.MIN_NORMAL_COORDINATE_VALUE);
      let l = this.parseNumberAttribute(o, "normalMaxY", PlaneMaskVisualization.MAX_NORMAL_COORDINATE_VALUE);
      let b = String(o.attribute("assetName") ?? "");
      let _ = r.getAsset(b);
      if (_ != null) {
        if (!_.flipH) {
          a = b;
        }
        t.addBitmap(_, d, c, f, l);
      }
    }
    return a;
  }
  parseNumberAttribute(e, t, r) {
    let a = String(e.attribute(t) ?? "");
    return a.length > 0 ? Number.parseFloat(a) : r;
  }
};
