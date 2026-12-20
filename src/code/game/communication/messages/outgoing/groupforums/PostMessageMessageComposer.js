var PostMessageMessageComposer = class {
  static {
    __name(this, "PostMessageMessageComposer");
  }
  _array;
  constructor(groupId, threadId, subject, message) {
    this._array = [groupId, threadId, subject, message];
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
