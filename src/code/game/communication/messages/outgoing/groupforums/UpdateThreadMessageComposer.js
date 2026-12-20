var UpdateThreadMessageComposer = class {
  static {
    __name(this, "UpdateThreadMessageComposer");
  }
  _array = [];
  constructor(groupId, threadId, r, a) {
    this._array = [groupId, threadId, a, r];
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
  unwatch(e) {}
};
