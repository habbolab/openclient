var ChatReviewGuideDecidesOnOfferMessageComposer = class {
  static {
    __name(this, "ChatReviewGuideDecidesOnOfferMessageComposer");
  }
  _data = [];
  constructor(accepted) {
    this._data = [accepted];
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
