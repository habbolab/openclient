var PollStartComposer = class {
  static {
    __name(this, "PollStartComposer");
  }
  _data;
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
