var NamedDropdownPreset = class extends WiredUIPreset {
  static {
    __name(this, "NamedDropdownPreset");
  }
  _container;
  _rowListView;
  _textPreset;
  _dropdownPreset;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r = false) {
    this._container = this._presetManager.createLayout("growing_container_view");
    this._textPreset = this._presetManager.createText(t, new TextParam(TextParam.MODE_STRETCH, r));
    this._dropdownPreset = this._presetManager.createDropdown(e);
    this._textPreset.window.y = this._presetWiredStyle.namedDropdownOffset;
    this._rowListView = this._presetManager.createSimpleListView(false, [this._textPreset, this._dropdownPreset], true);
    this._container.addChild(this._rowListView.window);
  }
  get selectedId() {
    return this._dropdownPreset.selectedId;
  }
  set selectedId(e) {
    this._dropdownPreset.selectedId = e;
  }
  get selected() {
    return this._dropdownPreset.selected;
  }
  reinit(e, t) {
    this._dropdownPreset.reinit(e, t);
  }
  reset() {
    this._dropdownPreset.reset();
  }
  get nameWidth() {
    return this._textPreset.width;
  }
  set nameWidth(e) {
    this._textPreset.width = e;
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
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._rowListView.resizeToWidth(e);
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
