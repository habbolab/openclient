var ChatReviewSessionCreateMessageComposer = class {
  static {
    __name(this, "ChatReviewSessionCreateMessageComposer");
  }
  _data = [];
  constructor(e, t) {
    this._data = [e, t];
  }
  get disposed() {
    return this._data === null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
