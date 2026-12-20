var WhisperMessageComposer = class {
  static {
    __name(this, "WhisperMessageComposer");
  }
  constructor(recipientName, text, styleId = 0) {
    this._recipientName = recipientName;
    this._text = text;
    this._styleId = styleId;
  }
  getMessageArray() {
    return [`${this._recipientName} ${this._text}`, this._styleId];
  }
  dispose() {}
};
