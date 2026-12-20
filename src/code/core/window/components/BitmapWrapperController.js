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
    let propertyDefaults = context.getWindowFactory().getThemeManager().getPropertyDefaults(style);
    this._disposesBitmap = !!propertyDefaults.get(PropertyKeys.HANDLE_BITMAP_DISPOSING).value;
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
  clone() {
    let clone = super.clone();
    clone._bitmapData = this._disposesBitmap && this._bitmapData ? this._bitmapData.clone() : this._bitmapData;
    clone._disposesBitmap = this._disposesBitmap;
    clone._bitmapAssetName = this._bitmapAssetName;
    return clone;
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
    let properties = [...super.properties];
    properties.unshift(this.createProperty(PropertyKeys.HANDLE_BITMAP_DISPOSING, this._disposesBitmap));
    properties.unshift(this.createProperty(PropertyKeys.BITMAP_ASSET_NAME, this._bitmapAssetName));
    return properties;
  }
  set properties(properties) {
    for (let property of properties)
      switch (property.key) {
        case PropertyKeys.HANDLE_BITMAP_DISPOSING:
          this._disposesBitmap = property.value;
          break;
        case PropertyKeys.BITMAP_ASSET_NAME:
          this._bitmapAssetName = property.value;
          break;
      }
    super.properties = properties;
  }
};
