var RequestFriendMessageComposer = class {
  static {
    __name(this, "RequestFriendMessageComposer");
  }
  _array;
  constructor(e) {
    this._array = [e];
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
