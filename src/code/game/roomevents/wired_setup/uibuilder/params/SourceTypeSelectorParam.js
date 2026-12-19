var SourceTypeSelectorParam = class {
  constructor(e, t, r = 0) {
    this._ids = e;
    this._messageListener = t;
    this._r91d4d7cb04c74e = r;
  }
  static {
    __name(this, "SourceTypeSelectorParam");
  }
  get ids() {
    return this._ids;
  }
  get currentSelection() {
    return this._r91d4d7cb04c74e;
  }
  get listener() {
    return this._messageListener;
  }
};
