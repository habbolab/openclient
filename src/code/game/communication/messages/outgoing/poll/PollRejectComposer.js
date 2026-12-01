var PollRejectComposer = class {
  static {
    __name(this, "PollRejectComposer");
  }
  _data = null;
  constructor(e) {
    this._data = [e];
  }
  getMessageArray() {
    return this._data;
  }
  dispose() {
    this._data = null;
  }
};
