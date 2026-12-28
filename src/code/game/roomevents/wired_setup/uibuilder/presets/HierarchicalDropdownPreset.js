var HierarchicalDropdownPreset = class extends WiredUIPreset {
  static {
    __name(this, "HierarchicalDropdownPreset");
  }
  _dropdown;
  _value = "";
  setupPreset(onChange = null) {
    this._dropdown = new HierarchicalDropdown(
      this._roomEvents.windowManager,
      (option) => {
        if (option.value != null) {
          this._value = option.value;
          onChange?.();
        }
      },
      IlluminaWiredStyle.palette(this._presetWiredStyle.name),
    );
  }
  setOptions(options) {
    this._dropdown.setOptions(options);
    this.select(this._value);
  }
  select(value) {
    this._value = value;
    this._dropdown.caption = value.length === 0 ? "${wired.ui.input.select}" : value;
    this._dropdown.select(value);
  }
  get value() {
    return this._value;
  }
  close() {
    this._dropdown.close();
  }
  get window() {
    return this._dropdown.window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._dropdown.resizeToWidth(width);
  }
  dispose() {
    if (!this.disposed) {
      this._dropdown.dispose();
      super.dispose();
      this._dropdown = null;
    }
  }
};
