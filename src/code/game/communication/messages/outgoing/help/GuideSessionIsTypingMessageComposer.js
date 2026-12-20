var GuideSessionIsTypingMessageComposer = class {
  static {
    __name(this, "GuideSessionIsTypingMessageComposer");
  }
  _data = [];
  _disposed = false;
  constructor(isTyping) {
    this._data.push(isTyping);
  }
  get disposed() {
    return this._disposed;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
    this._disposed = true;
  }
};
