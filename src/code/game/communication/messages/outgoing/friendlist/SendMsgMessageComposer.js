var SendMsgMessageComposer = class {
  static {
    __name(this, "SendMsgMessageComposer");
  }
  _array;
  constructor(e, t, r) {
    this._array = [e, t, r];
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
