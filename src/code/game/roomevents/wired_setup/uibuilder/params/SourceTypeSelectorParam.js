var SourceTypeSelectorParam = class {
  constructor(ids, messageListener, currentSelection = 0) {
    this._ids = ids;
    this._messageListener = messageListener;
    this._currentSelection = currentSelection;
  }
  static {
    __name(this, "SourceTypeSelectorParam");
  }
  get ids() {
    return this._ids;
  }
  get currentSelection() {
    return this._currentSelection;
  }
  get listener() {
    return this._messageListener;
  }
};
