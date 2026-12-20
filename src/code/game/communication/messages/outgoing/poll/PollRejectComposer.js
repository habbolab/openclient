var PollRejectComposer = class {
  static {
    __name(this, "PollRejectComposer");
  }
  _data = null;
  constructor(pollId) {
    this._data = [pollId];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
