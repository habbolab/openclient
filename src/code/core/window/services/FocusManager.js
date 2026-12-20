var FocusManager = class {
  static {
    __name(this, "FocusManager");
  }
  _disposed = false;
  _displayStage;
  _array;
  onActivateEvent = __name((...args) => {
    if (this._displayStage?.focus == null) {
      this.resolveNextFocusTarget();
    }
  }, "onActivateEvent");
  onFocusEvent = __name((...args) => {
    if (this._displayStage?.focus == null) {
      this.resolveNextFocusTarget();
    }
  }, "onFocusEvent");
  get disposed() {
    return this._disposed;
  }
  constructor(displayObject) {
    this._array = [];
    this._displayStage = displayObject.stage;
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
  registerFocusWindow(textFieldController) {
    if (this._array.indexOf(textFieldController) === -1) {
      this._array.push(textFieldController);
      if (this._displayStage?.focus == null) {
        textFieldController.focus();
      }
    }
  }
  removeFocusWindow(textFieldController) {
    let index = this._array.indexOf(textFieldController);
    if (index > -1) {
      this._array.splice(index, 1);
    }
    if (this._displayStage?.focus == null) {
      this.resolveNextFocusTarget();
    }
  }
  resolveNextFocusTarget() {
    for (let i = this._array.length - 1; i >= 0; i -= 1) {
      let textFieldController = this._array[i];
      if (textFieldController.disposed) this._array.splice(i, 1);
      else {
        textFieldController.focus();
        return textFieldController;
      }
    }
    return null;
  }
};
