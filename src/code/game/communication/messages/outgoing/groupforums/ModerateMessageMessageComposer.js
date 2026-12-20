var ModerateMessageMessageComposer = class {
  static {
    __name(this, "ModerateMessageMessageComposer");
  }
  _array = [];
  constructor(groupId, threadId, messageId, state) {
    this._array = [groupId, threadId, messageId, state];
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
