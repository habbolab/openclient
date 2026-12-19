var SourceTypeSelectorParam = class {
  constructor(e, t, r = 0) {
    this._ids = e;
    this._messageListener = t;
    this._currentSelection = r;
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
