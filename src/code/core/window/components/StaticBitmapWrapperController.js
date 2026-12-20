var StaticBitmapWrapperController = class extends BitmapDataController {
  static {
    __name(this, "StaticBitmapWrapperController");
  }
  _assetUri = "";
  _bitmapDataOwned = false;
  constructWindow(e, t, r, a, s, o, d, c = null, f = null, l = null, b = 0, _ = "") {
    this._assetUri = "";
    this._bitmapDataOwned = false;
    super.constructWindow(e, t, r, a, s, o, d, c, f, l, b, _);
  }
  dispose() {
    if (!this._disposed) {
      if (this._bitmapDataOwned) {
        this._bitmapData?.dispose();
      }
      super.dispose();
    }
  }
  get assetUri() {
    return this._assetUri;
  }
  set assetUri(assetUri) {
    if (this._assetUri !== assetUri) {
      this._assetUri = assetUri;
      if (assetUri == null || assetUri.length <= 0) {
        if (this._bitmapDataOwned) {
          this._bitmapData?.dispose();
        }
        this._bitmapData = null;
        this._bitmapDataOwned = false;
        this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
        return;
      }
      this._context.getResourceManager().retrieveAsset(this._assetUri, this);
    }
  }
  receiveAsset(soundAsset, t) {
    if (
      this._disposed ||
      !this._context.getResourceManager().isSameAsset(this._assetUri, t) ||
      !(soundAsset instanceof BitmapDataAsset)
    )
      return;
    let r = soundAsset;
    let content = r.content;
    if (content instanceof BitmapData) {
      if (this._bitmapData !== content) {
        if (this._bitmapDataOwned) {
          this._bitmapData?.dispose();
        }
        this._bitmapDataOwned = false;
        let rectangle = r.rectangle;
        if (content.width === rectangle.width && content.height === rectangle.height) {
          this._bitmapData = content;
        } else {
          this._bitmapData = new BitmapData(rectangle.width, rectangle.height);
          this._bitmapData.copyPixels(content, rectangle, new FlashPoint(0, 0));
          this._bitmapDataOwned = true;
        }
        this._context.invalidate(this, null, WindowRedrawFlag.REDRAW);
      }
      this.fitSize();
    }
  }
  clone() {
    let e = super.clone();
    e._bitmapData = this._bitmapDataOwned ? (this._bitmapData?.clone() ?? null) : this._bitmapData;
    e._assetUri = this._assetUri;
    e._bitmapDataOwned = this._bitmapDataOwned;
    return e;
  }
  get properties() {
    let e = [...super.properties];
    e.unshift(this.createProperty(PropertyKeys.ASSET_URI, this._assetUri));
    return e;
  }
  set properties(e) {
    for (let t of e)
      switch (t.key) {
        case PropertyKeys.ASSET_URI:
          this.assetUri = t.value;
          break;
      }
    super.properties = e;
  }
};
