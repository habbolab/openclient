var StackedHealthPointsHeartPrebake = class {
  constructor(e) {
    this._assets = e;
    this.heartWidth = e.background.width;
    this.heartHeight = e.background.height;
  }
  static {
    __name(this, "StackedHealthPointsHeartPrebake");
  }
  heartHeight;
  heartWidth;
  _heartPrebakesByArgb = {};
  getOrCreateHeartPrebake(e) {
    let t = String(e >>> 0);
    return this._heartPrebakesByArgb[t] ?? (this._heartPrebakesByArgb[t] = this.createHeartPrebake(e));
  }
  dispose() {
    for (let e of Object.values(this._heartPrebakesByArgb)) e.dispose();
    this._heartPrebakesByArgb = {};
    this._assets = null;
  }
  createHeartPrebake(e) {
    let t = new BitmapData(this.heartWidth, this.heartHeight, true, 0);
    let r = this._assets;
    t.lock();
    try {
      let a = new VariableFxBitmapComposer(t);
      a.clear(0);
      a.drawTintedLayer(r.background, 0, 0, e, BlendMode.NORMAL, 255);
      if (r.metallic != null) {
        a.drawLayer(r.metallic, 0, 0, BlendMode.ADD, 255);
      }
      for (let s of r.overlays) a.drawLayer(s.layer, 0, 0, s.blendMode, 255);
    } finally {
      t.unlock();
    }
    return t;
  }
};
