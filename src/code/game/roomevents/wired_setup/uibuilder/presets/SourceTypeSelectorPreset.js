var SourceTypeSelectorPreset = class extends WiredUIPreset {
  static {
    __name(this, "SourceTypeSelectorPreset");
  }
  _window;
  _picker;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e) {
    this._window = this._presetWiredStyle.createSourceTypeSelector();
    if (this._window.tags.indexOf("NEW") !== -1) {
      this._picker = new NewSourceTypePicker(this._roomEvents, this._window, e.listener);
    } else {
      this._picker = new SourceTypePicker(this._roomEvents, this._window, e.listener);
    }
    this._picker.initialize(e.ids, e.currentSelection);
  }
  select(e) {
    this._picker.select(e);
  }
  reinit(e, t) {
    this._picker.initialize(e, t);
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
  resizeToWidth(e) {
    super.resizeToWidth(e);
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
