var FloorEditorPreset = class extends WiredUIPreset {
  static {
    __name(this, "FloorEditorPreset");
  }
  _container;
  _list;
  _buttonRowPreset;
  _floorDrawingPreset;
  _centeredDrawing;
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(buttonRowPreset, floorDrawingPreset) {
    this._buttonRowPreset = buttonRowPreset;
    this._floorDrawingPreset = floorDrawingPreset;
    let layout = this._presetManager.createLayout("border_view");
    layout.color = this._presetWiredStyle.advancedBackgroundColor;
    this._centeredDrawing = this._presetManager.createCenteredContainerPreset(this._floorDrawingPreset, 5, layout);
    this._list = this._presetManager.createSimpleListView(true, [this._buttonRowPreset, this._centeredDrawing]);
    this._list.spacing = this._presetWiredStyle.genericVerticalSpacing;
    this._container = this._presetManager.createLayout("growing_container_view");
    this._container.addChild(this._list.window);
  }
  get window() {
    return this._container;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._list.resizeToWidth(width);
    this._container.width = width;
    this._container.height = this._list.window.height;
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
      this._buttonRowPreset = null;
      this._floorDrawingPreset = null;
      this._centeredDrawing = null;
    }
  }
};
