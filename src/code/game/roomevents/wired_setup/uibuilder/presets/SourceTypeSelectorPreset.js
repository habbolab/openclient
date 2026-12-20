var SourceTypeSelectorPreset = class extends WiredUIPreset {
  static {
    __name(this, "SourceTypeSelectorPreset");
  }
  _window;
  _picker;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(params) {
    this._window = this._presetWiredStyle.createSourceTypeSelector();
    if (this._window.tags.indexOf("NEW") !== -1) {
      this._picker = new NewSourceTypePicker(this._roomEvents, this._window, params.listener);
    } else {
      this._picker = new SourceTypePicker(this._roomEvents, this._window, params.listener);
    }
    this._picker.initialize(params.ids, params.currentSelection);
  }
  select(id) {
    this._picker.select(id);
  }
  reinit(ids, currentSelection) {
    this._picker.initialize(ids, currentSelection);
  }
  hasStaticWidth() {
    return true;
  }
  get staticWidth() {
    return this._window.width;
  }
  get window() {
    return this._window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._window.dispose();
      this._window = null;
      this._picker.dispose();
      this._picker = null;
    }
  }
};
