var StaticBitmapWrapperController = class extends BitmapDataController {
  static {
    __name(this, "StaticBitmapWrapperController");
  }
  _assetUri = "";
  _bitmapDataOwned = false;
  constructWindow(
    name,
    type,
    style,
    param,
    context,
    rectangle,
    parent,
    procedure = null,
    properties = null,
    tags = null,
    id = 0,
    dynamicStyle = "",
  ) {
    this._assetUri = "";
    this._bitmapDataOwned = false;
    super.constructWindow(
      name,
      type,
      style,
      param,
      context,
      rectangle,
      parent,
      procedure,
      properties,
      tags,
      id,
      dynamicStyle,
    );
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
  receiveAsset(soundAsset, assetUri) {
    if (
      this._disposed ||
      !this._context.getResourceManager().isSameAsset(this._assetUri, assetUri) ||
      !(soundAsset instanceof BitmapDataAsset)
    )
      return;
    let bitmapDataAsset = soundAsset;
    let content = bitmapDataAsset.content;
    if (content instanceof BitmapData) {
      if (this._bitmapData !== content) {
        if (this._bitmapDataOwned) {
          this._bitmapData?.dispose();
        }
        this._bitmapDataOwned = false;
        let rectangle = bitmapDataAsset.rectangle;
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
    let clone = super.clone();
    clone._bitmapData = this._bitmapDataOwned ? (this._bitmapData?.clone() ?? null) : this._bitmapData;
    clone._assetUri = this._assetUri;
    clone._bitmapDataOwned = this._bitmapDataOwned;
    return clone;
  }
  get properties() {
    let properties = [...super.properties];
    properties.unshift(this.createProperty(PropertyKeys.ASSET_URI, this._assetUri));
    return properties;
  }
  set properties(properties) {
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.ASSET_URI:
          this.assetUri = property.value;
          break;
      }
    super.properties = properties;
  }
};
