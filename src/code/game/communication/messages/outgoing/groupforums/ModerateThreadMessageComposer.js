var ModerateThreadMessageComposer = class {
  static {
    __name(this, "ModerateThreadMessageComposer");
  }
  _array = [];
  constructor(groupId, threadId, state) {
    this._array = [groupId, threadId, state];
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
