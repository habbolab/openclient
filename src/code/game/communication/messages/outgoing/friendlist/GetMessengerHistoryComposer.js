var GetMessengerHistoryComposer = class {
  static {
    __name(this, "GetMessengerHistoryComposer");
  }
  _array;
  constructor(e, t) {
    this._array = [e, t];
  }
  get disposed() {
    return false;
  }
  dispose() {
    this._array = [];
  }
  getMessageArray() {
    return this._array;
  }
};
