var ShoutMessageComposer = class {
  static {
    __name(this, "ShoutMessageComposer");
  }
  constructor(text, styleId = 0) {
    this._text = text;
    this._styleId = styleId;
  }
  getMessageArray() {
    return [this._text, this._styleId];
  }
  dispose() {}
};
