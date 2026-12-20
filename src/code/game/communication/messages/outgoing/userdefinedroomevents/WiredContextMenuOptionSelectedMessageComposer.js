var WiredContextMenuOptionSelectedMessageComposer = class {
  static {
    __name(this, "WiredContextMenuOptionSelectedMessageComposer");
  }
  _array;
  constructor(isUser, targetId, optionId) {
    this._array = [isUser, targetId | 0, optionId | 0];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array === null;
  }
};
