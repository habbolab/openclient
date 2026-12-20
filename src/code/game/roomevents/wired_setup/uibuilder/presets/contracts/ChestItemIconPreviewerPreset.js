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
    let t = null;
    if (item != null) {
      t = new ChestItemTypeRenderableWrapper(item);
    }
    this.widgetWindow.widget.productInfo = t;
  }
  get item() {
    return this._item;
  }
  get window() {
    return this._window;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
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
