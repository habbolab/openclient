var GetThreadsMessageComposer = class {
  static {
    __name(this, "GetThreadsMessageComposer");
  }
  _array = [];
  constructor(groupId, startIndex, amount) {
    this._array = [groupId, startIndex, amount];
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
