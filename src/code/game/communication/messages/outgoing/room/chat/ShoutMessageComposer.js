var ShoutMessageComposer = class {
  static {
    __name(this, "ShoutMessageComposer");
  }
  constructor(e, t = 0) {
    this._text = e;
    this._styleId = t;
  }
  getMessageArray() {
    return [this._text, this._styleId];
  }
  dispose() {}
};
