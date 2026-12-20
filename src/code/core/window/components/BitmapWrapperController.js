var BitmapWrapperController = class extends BitmapDataController {
  static {
    __name(this, "BitmapWrapperController");
  }
  _disposesBitmap = false;
  _bitmapAssetName = "";
  get bitmap() {
    return this._bitmapData;
  }
  set bitmap(bitmapData) {
    if (this._disposesBitmap && this._bitmapData && bitmapData !== this._bitmapData) {
      this._bitmapData.dispose();
    }
    this._bitmapData = bitmapData;
    this.fitSize();
    this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
  }
  get bitmapData() {
    return this.bitmap;
  }
  set bitmapData(bitmap) {
    this.bitmap = bitmap;
  }
  get bitmapAssetName() {
    return this._bitmapAssetName;
  }
  set bitmapAssetName(bitmapAssetName) {
    this._bitmapAssetName = bitmapAssetName;
  }
  get disposesBitmap() {
    return this._disposesBitmap;
  }
  set disposesBitmap(disposesBitmap) {
    this._disposesBitmap = disposesBitmap;
  }
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    let propertyDefaults = s.getWindowFactory().getThemeManager().getPropertyDefaults(r);
    this._disposesBitmap = !!propertyDefaults.get(PropertyKeys.HANDLE_BITMAP_DISPOSING).value;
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
