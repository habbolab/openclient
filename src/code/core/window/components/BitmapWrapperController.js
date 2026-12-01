var BitmapWrapperController = class extends BitmapDataController {
  static {
    __name(this, "BitmapWrapperController");
  }
  _disposesBitmap = false;
  _bitmapAssetName = "";
  get bitmap() {
    return this._bitmapData;
  }
  set bitmap(e) {
    if (this._disposesBitmap && this._bitmapData && e !== this._bitmapData) {
      this._bitmapData.dispose();
    }
    this._bitmapData = e;
    this.fitSize();
    this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
  }
  get bitmapData() {
    return this.bitmap;
  }
  set bitmapData(e) {
    this.bitmap = e;
  }
  get bitmapAssetName() {
    return this._bitmapAssetName;
  }
  set bitmapAssetName(e) {
    this._bitmapAssetName = e;
  }
  get disposesBitmap() {
    return this._disposesBitmap;
  }
  set disposesBitmap(e) {
    this._disposesBitmap = e;
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    let u = s.getWindowFactory().getThemeManager().getPropertyDefaults(r);
    this._disposesBitmap = !!u.get(PropertyKeys.HANDLE_BITMAP_DISPOSING).value;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
  }
  clone() {
    let e = super.clone();
    e._bitmapData = this._disposesBitmap && this._bitmapData ? this._bitmapData.clone() : this._bitmapData;
    e._disposesBitmap = this._disposesBitmap;
    e._bitmapAssetName = this._bitmapAssetName;
    return e;
  }
  dispose() {
    if (this._bitmapData) {
      if (this._disposesBitmap) {
        this._bitmapData.dispose();
      }
      this._bitmapData = null;
    }
    super.dispose();
  }
  get properties() {
    let e = [...super.properties];
    e.unshift(this.createProperty(PropertyKeys.HANDLE_BITMAP_DISPOSING, this._disposesBitmap));
    e.unshift(this.createProperty(PropertyKeys.BITMAP_ASSET_NAME, this._bitmapAssetName));
    return e;
  }
  set properties(e) {
    for (let t of e)
      switch (t.key) {
        case PropertyKeys.HANDLE_BITMAP_DISPOSING:
          this._disposesBitmap = t.value;
          break;
        case PropertyKeys.BITMAP_ASSET_NAME:
          this._bitmapAssetName = t.value;
          break;
      }
    super.properties = e;
  }
};
