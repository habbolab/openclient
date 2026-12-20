var NamedDropdownPreset = class extends WiredUIPreset {
  static {
    __name(this, "NamedDropdownPreset");
  }
  _container;
  _rowListView;
  _textPreset;
  _dropdownPreset;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(dropdownParam, text, bold = false) {
    this._container = this._presetManager.createLayout("growing_container_view");
    this._textPreset = this._presetManager.createText(text, new TextParam(TextParam.MODE_STRETCH, bold));
    this._dropdownPreset = this._presetManager.createDropdown(dropdownParam);
    this._textPreset.window.y = this._presetWiredStyle.namedDropdownOffset;
    this._rowListView = this._presetManager.createSimpleListView(false, [this._textPreset, this._dropdownPreset], true);
    this._container.addChild(this._rowListView.window);
  }
  get selectedId() {
    return this._dropdownPreset.selectedId;
  }
  set selectedId(selectedId) {
    this._dropdownPreset.selectedId = selectedId;
  }
  get selected() {
    return this._dropdownPreset.selected;
  }
  reinit(options, selectedId) {
    this._dropdownPreset.reinit(options, selectedId);
  }
  reset() {
    this._dropdownPreset.reset();
  }
  get nameWidth() {
    return this._textPreset.width;
  }
  set nameWidth(nameWidth) {
    this._textPreset.width = nameWidth;
    this._rowListView.resize();
  }
  hasStaticWidth() {
    return this._dropdownPreset.hasStaticWidth();
  }
  get staticWidth() {
    if (this.hasStaticWidth()) return this._container.width;
    throw new Error("Named dropdown has no static width");
  }
  get window() {
    return this._container;
  }
  resizeToWidth(expectedWidth) {
    super.resizeToWidth(expectedWidth);
    this._rowListView.resizeToWidth(expectedWidth);
  }
  get childPresets() {
    return [this._rowListView];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._rowListView.dispose();
      this._rowListView = null;
      this._container = null;
      this._textPreset = null;
      this._dropdownPreset = null;
    }
  }
};
