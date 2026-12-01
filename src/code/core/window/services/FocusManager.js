var FocusManager = class {
  static {
    __name(this, "FocusManager");
  }
  _disposed = false;
  _displayStage;
  _array;
  onActivateEvent = __name((...e) => {
    if (this._displayStage?.focus == null) {
      this.resolveNextFocusTarget();
    }
  }, "onActivateEvent");
  onFocusEvent = __name((...e) => {
    if (this._displayStage?.focus == null) {
      this.resolveNextFocusTarget();
    }
  }, "onFocusEvent");
  get disposed() {
    return this._disposed;
  }
  constructor(e) {
    this._array = [];
    this._displayStage = e.stage;
    this._displayStage?.addEventListener(FlashEvent.ACTIVATE, this.onActivateEvent);
    this._displayStage?.addEventListener(FlashFocusEvent.FOCUS_OUT, this.onFocusEvent);
    this._displayStage?.addEventListener(FlashFocusEvent.KEY_FOCUS_CHANGE, this.onFocusEvent);
    this._displayStage?.addEventListener(FlashFocusEvent.MOUSE_FOCUS_CHANGE, this.onFocusEvent);
  }
  dispose() {
    if (!this._disposed) {
      this._displayStage?.removeEventListener(FlashEvent.ACTIVATE, this.onActivateEvent);
      this._displayStage?.removeEventListener(FlashFocusEvent.FOCUS_OUT, this.onFocusEvent);
      this._displayStage?.removeEventListener(FlashFocusEvent.KEY_FOCUS_CHANGE, this.onFocusEvent);
      this._displayStage?.removeEventListener(FlashFocusEvent.MOUSE_FOCUS_CHANGE, this.onFocusEvent);
      this._displayStage = null;
      this._array = [];
      this._disposed = true;
    }
  }
  registerFocusWindow(e) {
    if (this._array.indexOf(e) === -1) {
      this._array.push(e);
      if (this._displayStage?.focus == null) {
        e.focus();
      }
    }
  }
  removeFocusWindow(e) {
    let t = this._array.indexOf(e);
    if (t > -1) {
      this._array.splice(t, 1);
    }
    if (this._displayStage?.focus == null) {
      this.resolveNextFocusTarget();
    }
  }
  resolveNextFocusTarget() {
    for (let e = this._array.length - 1; e >= 0; e -= 1) {
      let t = this._array[e];
      if (t.disposed) this._array.splice(e, 1);
      else {
        t.focus();
        return t;
      }
    }
    return null;
  }
};
