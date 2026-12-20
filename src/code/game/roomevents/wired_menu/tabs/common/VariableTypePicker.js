var VariableTypePicker = class VariableTypePicker {
  constructor(container, onSelectCallback) {
    this._container = container;
    this._onSelectCallback = onSelectCallback;
    this.setMode(VariableTypePicker.SELECTION_TYPES[0], true);
    for (let type of VariableTypePicker.SELECTION_TYPES) {
      let button = this.getButton(type);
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
  set selectedType(buttonId) {
    for (let type of VariableTypePicker.SELECTION_TYPES) {
      let button = this.getButton(type);
      if (button != null && button.id === buttonId) {
        this.setMode(this.getButtonTypeName(button), true);
      }
    }
  }
  update(e) {
    if (this._container != null)
      for (let type of VariableTypePicker.SELECTION_TYPES) {
        let button = this.getButton(type);
        if (button != null && this._selected === type && (button.state & WindowState.WINDOW_STATE_PRESSED) === 0) {
          button.state |= WindowState.WINDOW_STATE_PRESSED;
        }
      }
  }
  dispose() {
    if (!this._disposed) {
      for (let type of VariableTypePicker.SELECTION_TYPES) {
        let button = this.getButton(type);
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
  maybeCancelEvent = __name((event) => {
    let target = event.target;
    if (target != null) {
      if (event.type === WindowMouseEvent.OUT && target.id === this._selectedType) {
        event.preventWindowOperation();
      }
      if (event.type === WindowMouseEvent.UP) {
        this.setMode(this.getButtonTypeName(target));
        event.preventWindowOperation();
      }
    }
  }, "maybeCancelEvent");
  getButtonTypeName(unknownICoreWindowComponents4) {
    return unknownICoreWindowComponents4.name.split("_")[1] ?? "";
  }
  setMode(selected, silent = false) {
    this._selected = selected;
    for (let type of VariableTypePicker.SELECTION_TYPES) {
      let button = this.getButton(type);
      if (button != null && this._selected !== type) {
        button.state &= ~WindowState.WINDOW_STATE_PRESSED;
        button.state &= ~WindowState.WINDOW_STATE_HOVERING;
      }
    }
    let button = this.getButton(this._selected);
    if (button != null && button.id !== this._selectedType) {
      this._selectedType = button.id;
      if (!silent) {
        this._onSelectCallback?.(this._selectedType);
      }
    }
  }
  getButton(type) {
    return this._container?.findChildByName(`type_${type}_button`);
  }
};
