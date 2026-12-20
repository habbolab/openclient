var ChatMessageComposer = class {
  static {
    __name(this, "ChatMessageComposer");
  }
  constructor(text, styleId = 0, chatTrackingId = -1) {
    this._text = text;
    this._styleId = styleId;
    this._chatTrackingId = chatTrackingId;
  }
  getMessageArray() {
    return [this._text, this._styleId, this._chatTrackingId];
  }
  dispose() {}
};
