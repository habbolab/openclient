var ChatReviewGuideDetachedMessageComposer = class {
  static {
    __name(this, "ChatReviewGuideDetachedMessageComposer");
  }
  _data = [];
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
