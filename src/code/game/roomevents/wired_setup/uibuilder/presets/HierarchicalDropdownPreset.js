var HierarchicalDropdownPreset = class extends WiredUIPreset {
  static {
    __name(this, "HierarchicalDropdownPreset");
  }
  _dropdown;
  _value = "";
  setupPreset(e = null) {
    this._dropdown = new HierarchicalDropdown(this._roomEvents.windowManager, (t) => {
      if (t.value != null) {
        this._value = t.value;
        e?.();
      }
    });
  }
  setOptions(e) {
    this._dropdown.setOptions(e);
    this.select(this._value);
  }
  select(e) {
    this._value = e;
    this._dropdown.caption = e.length === 0 ? "${wired.ui.input.select}" : e;
    this._dropdown.select(e);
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
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._dropdown.resizeToWidth(e);
  }
  dispose() {
    if (!this.disposed) {
      this._dropdown.dispose();
      super.dispose();
      this._dropdown = null;
    }
  }
};
