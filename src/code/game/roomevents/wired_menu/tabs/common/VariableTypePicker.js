var VariableTypePicker = class VariableTypePicker {
  constructor(e, t) {
    this._container = e;
    this._onSelectCallback = t;
    this.setMode(VariableTypePicker.SELECTION_TYPES[0], true);
    for (let r of VariableTypePicker.SELECTION_TYPES) {
      let a = this.getButton(r);
      if (a != null) {
        a.addEventListener(WindowMouseEvent.OUT, this.maybeCancelEvent);
        a.addEventListener(WindowMouseEvent.UP, this.maybeCancelEvent);
      }
    }
  }
  static {
    __name(this, "VariableTypePicker");
  }
  static SELECTION_TYPES = ["furni", "user", "global", "context"];
  _disposed = false;
  _selected = null;
  _selectedType = 0;
  get disposed() {
    return this._disposed;
  }
  get selectedType() {
    return this._selectedType;
  }
  set selectedType(e) {
    for (let t of VariableTypePicker.SELECTION_TYPES) {
      let r = this.getButton(t);
      if (r != null && r.id === e) {
        this.setMode(this.getButtonTypeName(r), true);
      }
    }
  }
  update(e) {
    if (this._container != null)
      for (let t of VariableTypePicker.SELECTION_TYPES) {
        let r = this.getButton(t);
        if (r != null && this._selected === t && (r.state & WindowState.WINDOW_STATE_PRESSED) === 0) {
          r.state |= WindowState.WINDOW_STATE_PRESSED;
        }
      }
  }
  dispose() {
    if (!this._disposed) {
      for (let e of VariableTypePicker.SELECTION_TYPES) {
        let t = this.getButton(e);
        if (t != null) {
          t.removeEventListener(WindowMouseEvent.OUT, this.maybeCancelEvent);
          t.removeEventListener(WindowMouseEvent.UP, this.maybeCancelEvent);
        }
      }
      this._container = null;
      this._onSelectCallback = null;
      this._selected = null;
      this._disposed = true;
    }
  }
  maybeCancelEvent = __name((e) => {
    let t = e.target;
    if (t != null) {
      if (e.type === WindowMouseEvent.OUT && t.id === this._selectedType) {
        e.preventWindowOperation();
      }
      if (e.type === WindowMouseEvent.UP) {
        this.setMode(this.getButtonTypeName(t));
        e.preventWindowOperation();
      }
    }
  }, "maybeCancelEvent");
  getButtonTypeName(e) {
    return e.name.split("_")[1] ?? "";
  }
  setMode(e, t = false) {
    this._selected = e;
    for (let a of VariableTypePicker.SELECTION_TYPES) {
      let s = this.getButton(a);
      if (s != null && this._selected !== a) {
        s.state &= ~WindowState.WINDOW_STATE_PRESSED;
        s.state &= ~WindowState.WINDOW_STATE_HOVERING;
      }
    }
    let r = this.getButton(this._selected);
    if (r != null && r.id !== this._selectedType) {
      this._selectedType = r.id;
      if (!t) {
        this._onSelectCallback?.(this._selectedType);
      }
    }
  }
  getButton(e) {
    return this._container?.findChildByName(`type_${e}_button`);
  }
};
