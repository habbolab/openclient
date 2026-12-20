var SendMsgMessageComposer = class {
  static {
    __name(this, "SendMsgMessageComposer");
  }
  _array;
  constructor(conversationId, text, confirmationId) {
    this._array = [conversationId, text, confirmationId];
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
