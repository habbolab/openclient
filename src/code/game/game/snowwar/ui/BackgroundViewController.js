var BackgroundViewController = class {
  constructor(e) {
    this._gameEngine = e;
  }
  static {
    __name(this, "BackgroundViewController");
  }
  _disposed = false;
  _background = null;
  get disposed() {
    return this._disposed;
  }
  dispose() {
    this._background?.dispose();
    this._background = null;
    this._disposed = true;
  }
  get background() {
    if (this._background == null) {
      this.createView();
    }
    return this._background;
  }
  createView() {
    let e = this._gameEngine.windowManager?.getDesktop(0);
    this._background = SnowWarWindowUtils.createWindow("snowwar_loading_background_xml", 1);
    !(e == null || this._background == null) &&
      ((this._background.width = e.width),
      (this._background.height = e.height),
      e.addChildAt(this._background, 0),
      this.setBitmap("bg_sky", "sky", this._background),
      this.setBitmap("bg_sunshine", "sunshine", this._background),
      this.setBitmap("bg_vista_1", "vista_1", this._background, true),
      this.setBitmap("bg_vista_2", "vista_2", this._background, true),
      this.setBitmap("bg_vista_3", "vista_3", this._background, true));
  }
  setBitmap(e, t, r, a = false) {
    let s = this._gameEngine.assets?.getAssetByName(e);
    let o = r.findChildByName(t);
    let d = s?.content;
    if (!(o == null || d == null)) {
      if (a) {
        let c = new BitmapData(r.width, d.height, true, 0);
        for (let f = 0; f < Math.floor(r.width / d.width) + 1; f++)
          c.copyPixels(d, d.rect, new FlashPoint(f * d.width, 0));
        o.bitmap = c;
        return;
      }
      o.bitmap = d;
      o.disposesBitmap = false;
    }
  }
};
