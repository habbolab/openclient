var ChestItemIconPreviewerPreset = class extends WiredUIPreset {
  static {
    __name(this, "ChestItemIconPreviewerPreset");
  }
  _window;
  _item = null;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset() {
    this._window = this._presetWiredStyle.createProductIconPreviewer();
    this.widgetWindow.widget.unknownImageUri = "";
  }
  set item(e) {
    this._item = e;
    let t = null;
    if (e != null) {
      t = new ChestItemTypeRenderableWrapper(e);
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
