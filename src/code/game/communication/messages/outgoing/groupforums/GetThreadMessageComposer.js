var GetThreadMessageComposer = class {
  static {
    __name(this, "GetThreadMessageComposer");
  }
  _array = [];
  constructor(groupId, threadId) {
    this._array = [groupId, threadId];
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
