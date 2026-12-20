var GetMessengerHistoryComposer = class {
  static {
    __name(this, "GetMessengerHistoryComposer");
  }
  _array;
  constructor(conversationId, oldestMessageId) {
    this._array = [conversationId, oldestMessageId];
  }
  get disposed() {
    return false;
  }
  dispose() {
    this._array = [];
  }
  getMessageArray() {
    return this._array;
  }
};
