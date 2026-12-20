var GetMessagesMessageComposer = class {
  static {
    __name(this, "GetMessagesMessageComposer");
  }
  _array = [];
  constructor(groupId, threadId, startIndex, amount) {
    this._array = [groupId, threadId, startIndex, amount];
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
