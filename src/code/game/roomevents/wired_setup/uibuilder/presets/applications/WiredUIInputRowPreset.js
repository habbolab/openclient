var WiredUIInputRowPreset = class extends WiredUIPreset {
  static {
    __name(this, "WiredUIInputRowPreset");
  }
  _picker;
  _r780cdba7cd895a;
  _row;
  setupPreset(onClick) {
    this._picker = this._presetManager.createHierarchicalDropdownPreset();
    this._r780cdba7cd895a = this._presetManager.createAssetButtonPreset(
      "input_remove",
      "${wired.ui.input.remove}",
      onClick,
    );
    this._row = this._presetManager.createSimpleListView(false, [this._picker, this._r780cdba7cd895a], true);
  }
  initialize(options, value) {
    this._picker.setOptions(options);
    this._picker.select(value);
  }
  select(value) {
    this._picker.select(value);
  }
  get value() {
    return this._picker.value;
  }
  close() {
    this._picker.close();
  }
  set _r70f14ec26f52a7(removable) {
    this._r780cdba7cd895a.disabled = !removable;
  }
  get window() {
    return this._row.window;
  }
  get childPresets() {
    return [this._row];
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._row.resizeToWidth(width);
  }
};
