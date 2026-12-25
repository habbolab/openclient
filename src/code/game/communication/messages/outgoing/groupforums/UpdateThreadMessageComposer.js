var UpdateThreadMessageComposer = class {
  static {
    __name(this, "UpdateThreadMessageComposer");
  }
  _array = [];
  constructor(groupId, threadId, isLocked, isSticky) {
    this._array = [groupId, threadId, isSticky, isLocked];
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
  unwatch(unused) {}
};
