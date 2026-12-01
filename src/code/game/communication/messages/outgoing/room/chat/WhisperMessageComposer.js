var WhisperMessageComposer = class {
  static {
    __name(this, "WhisperMessageComposer");
  }
  constructor(e, t, r = 0) {
    this._recipientName = e;
    this._text = t;
    this._styleId = r;
  }
  getMessageArray() {
    return [`${this._recipientName} ${this._text}`, this._styleId];
  }
  dispose() {}
};
