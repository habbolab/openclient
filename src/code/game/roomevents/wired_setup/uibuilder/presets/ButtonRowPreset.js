var ButtonRowPreset = class extends WiredUIPreset {
  static {
    __name(this, "ButtonRowPreset");
  }
  _container;
  _list;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(buttons) {
    this._container = this._presetManager.createLayout("growing_container_view");
    this._list = this._presetManager.createSimpleListView(false, buttons);
    this._list.spacing = this._presetWiredStyle.buttonRowSpacing;
    this._container.addChild(this._list.window);
  }
  get window() {
    return this._container;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._list.resizeToWidth(width);
  }
  get childPresets() {
    return [this._list];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._container.dispose();
      this._container = null;
      this._list = null;
    }
  }
};
