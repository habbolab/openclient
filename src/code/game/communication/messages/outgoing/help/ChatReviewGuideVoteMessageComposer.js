var ChatReviewGuideVoteMessageComposer = class {
  static {
    __name(this, "ChatReviewGuideVoteMessageComposer");
  }
  _data = [];
  constructor(vote) {
    this._data = [vote];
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
