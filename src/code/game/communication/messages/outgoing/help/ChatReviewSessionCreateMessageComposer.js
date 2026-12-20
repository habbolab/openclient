var ChatReviewSessionCreateMessageComposer = class {
  static {
    __name(this, "ChatReviewSessionCreateMessageComposer");
  }
  _data = [];
  constructor(reportedUserId, reportedRoomId) {
    this._data = [reportedUserId, reportedRoomId];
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
