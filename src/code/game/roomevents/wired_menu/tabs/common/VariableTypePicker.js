var VariableTypePicker = class VariableTypePicker {
  constructor(container, onSelectCallback) {
    this._container = container;
    this._onSelectCallback = onSelectCallback;
    this.setMode(VariableTypePicker.SELECTION_TYPES[0], true);
    for (let r of VariableTypePicker.SELECTION_TYPES) {
      let button = this.getButton(r);
      if (button != null) {
        button.addEventListener(WindowMouseEvent.OUT, this.maybeCancelEvent);
        button.addEventListener(WindowMouseEvent.UP, this.maybeCancelEvent);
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
      let button = this.getButton(t);
      if (button != null && button.id === e) {
        this.setMode(this.getButtonTypeName(button), true);
      }
    }
  }
  update(e) {
    if (this._container != null)
      for (let t of VariableTypePicker.SELECTION_TYPES) {
        let button = this.getButton(t);
        if (button != null && this._selected === t && (button.state & WindowState.WINDOW_STATE_PRESSED) === 0) {
          button.state |= WindowState.WINDOW_STATE_PRESSED;
        }
      }
  }
  dispose() {
    if (!this._disposed) {
      for (let e of VariableTypePicker.SELECTION_TYPES) {
        let button = this.getButton(e);
        if (button != null) {
          button.removeEventListener(WindowMouseEvent.OUT, this.maybeCancelEvent);
          button.removeEventListener(WindowMouseEvent.UP, this.maybeCancelEvent);
        }
      }
      this._container = null;
      this._onSelectCallback = null;
      this._selected = null;
      this._disposed = true;
    }
  }
  maybeCancelEvent = __name((e) => {
    let target = e.target;
    if (target != null) {
      if (e.type === WindowMouseEvent.OUT && target.id === this._selectedType) {
        e.preventWindowOperation();
      }
      if (e.type === WindowMouseEvent.UP) {
        this.setMode(this.getButtonTypeName(target));
        e.preventWindowOperation();
      }
    }
  }, "maybeCancelEvent");
  getButtonTypeName(unknownICoreWindowComponents4) {
    return unknownICoreWindowComponents4.name.split("_")[1] ?? "";
  }
  setMode(selected, t = false) {
    this._selected = selected;
    for (let a of VariableTypePicker.SELECTION_TYPES) {
      let button = this.getButton(a);
      if (button != null && this._selected !== a) {
        button.state &= ~WindowState.WINDOW_STATE_PRESSED;
        button.state &= ~WindowState.WINDOW_STATE_HOVERING;
      }
    }
    let button = this.getButton(this._selected);
    if (button != null && button.id !== this._selectedType) {
      this._selectedType = button.id;
      if (!t) {
        this._onSelectCallback?.(this._selectedType);
      }
    }
  }
  getButton(e) {
    return this._container?.findChildByName(`type_${e}_button`);
  }
};
