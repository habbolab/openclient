var ChatMessageComposer = class {
  static {
    __name(this, "ChatMessageComposer");
  }
  constructor(e, t = 0, r = -1) {
    this._text = e;
    this._styleId = t;
    this._chatTrackingId = r;
  }
  getMessageArray() {
    return [this._text, this._styleId, this._chatTrackingId];
  }
  dispose() {}
};
