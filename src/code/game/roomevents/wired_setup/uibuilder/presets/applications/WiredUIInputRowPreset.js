var WiredUIInputRowPreset = class extends WiredUIPreset {
  static {
    __name(this, "WiredUIInputRowPreset");
  }
  _picker;
  _r780cdba7cd895a;
  _row;
  setupPreset(e) {
    this._picker = this._presetManager.createHierarchicalDropdownPreset();
    this._r780cdba7cd895a = this._presetManager.createAssetButtonPreset("input_remove", "${wired.ui.input.remove}", e);
    this._row = this._presetManager.createSimpleListView(false, [this._picker, this._r780cdba7cd895a], true);
  }
  initialize(e, t) {
    this._picker.setOptions(e);
    this._picker.select(t);
  }
  select(e) {
    this._picker.select(e);
  }
  get value() {
    return this._picker.value;
  }
  close() {
    this._picker.close();
  }
  set _r70f14ec26f52a7(e) {
    this._r780cdba7cd895a.disabled = !e;
  }
  get window() {
    return this._row.window;
  }
  get childPresets() {
    return [this._row];
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._row.resizeToWidth(e);
  }
};
