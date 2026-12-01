var MaskedHeartFillFramePrebake = class MaskedHeartFillFramePrebake {
  constructor(e) {
    this._assets = e;
    this.frameWidth = e.background.width;
    this.frameHeight = e.background.height;
    this.progressPixelWidth = Math.max(
      0,
      this.frameWidth - MaskedHeartFillFramePrebake.FILL_X - MaskedHeartFillFramePrebake.FILL_RIGHT_PADDING,
    );
  }
  static {
    __name(this, "MaskedHeartFillFramePrebake");
  }
  static FILL_X = 2;
  static FILL_RIGHT_PADDING = 2;
  static END_POINTER_OFFSET_X = 1;
  static POINTER_VERTICAL_PADDING = 2;
  frameWidth;
  frameHeight;
  progressPixelWidth;
  _framesByArgb = {};
  getOrCreateFrame(e, t) {
    let r = Math.max(0, Math.min(this.progressPixelWidth, t | 0));
    let a = String(e >>> 0);
    let s = this._framesByArgb[a] ?? (this._framesByArgb[a] = {});
    return s[String(r)] ?? (s[String(r)] = this.createFrame(e, r));
  }
  dispose() {
    for (let e of Object.values(this._framesByArgb)) for (let t of Object.values(e)) t.dispose();
    this._framesByArgb = {};
    this._assets = null;
  }
  createFrame(e, t) {
    let r = new BitmapData(this.frameWidth, this.frameHeight, true, 0);
    let a = this.createProgressClip(t);
    let s = this._assets;
    r.lock();
    try {
      let o = new VariableFxBitmapComposer(r);
      o.drawLayer(s.background, 0, 0, BlendMode.NORMAL, 255);
      if (t > 0 && a != null) {
        o.drawTintedLayer(s.bar, 0, 0, e, BlendMode.NORMAL, 255, a);
        this.drawEndPointer(o, s.endPointer, s.mask, t);
        if (s.metallic != null) {
          o.drawLayer(s.metallic, 0, 0, BlendMode.ADD, 255, a);
        }
        for (let d of s.overlays) o.drawLayer(d.layer, 0, 0, d.blendMode, 255, a);
      }
    } finally {
      r.unlock();
    }
    return r;
  }
  drawEndPointer(e, t, r, a) {
    let s = MaskedHeartFillFramePrebake.FILL_X + a - 1;
    let o = r.width >= this.frameWidth ? 0 : s - ((r.width / 2) | 0);
    let d = r.height >= this.frameHeight ? 0 : ((this.frameHeight - r.height) / 2) | 0;
    e.drawMaskedLayer(
      t,
      r,
      s - MaskedHeartFillFramePrebake.END_POINTER_OFFSET_X,
      0,
      o,
      d,
      BlendMode.MULTIPLY,
      255,
      new VariableFxClipRect(
        s,
        MaskedHeartFillFramePrebake.POINTER_VERTICAL_PADDING,
        1,
        Math.max(0, this.frameHeight - MaskedHeartFillFramePrebake.POINTER_VERTICAL_PADDING * 2),
      ),
    );
  }
  createProgressClip(e) {
    return e <= 0 ? null : new VariableFxClipRect(MaskedHeartFillFramePrebake.FILL_X, 0, e, this.frameHeight);
  }
};
