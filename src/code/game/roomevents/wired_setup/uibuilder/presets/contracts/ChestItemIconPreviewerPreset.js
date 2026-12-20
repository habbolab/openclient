var ChestItemIconPreviewerPreset = class extends WiredUIPreset {
  static {
    __name(this, "ChestItemIconPreviewerPreset");
  }
  _window;
  _item = null;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset() {
    this._window = this._presetWiredStyle.createProductIconPreviewer();
    this.widgetWindow.widget.unknownImageUri = "";
  }
  set item(item) {
    this._item = item;
    let productInfo = null;
    if (item != null) {
      productInfo = new ChestItemTypeRenderableWrapper(item);
    }
    this.widgetWindow.widget.productInfo = productInfo;
  }
  get item() {
    return this._item;
  }
  get window() {
    return this._window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
  }
  hasStaticWidth() {
    return true;
  }
  get staticWidth() {
    return this._window.width;
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._window.dispose();
      this._window = null;
    }
  }
  get widgetWindow() {
    return this._window.findChildByName("icon_preview");
  }
};
