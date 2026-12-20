var SendHabbiconMessageComposer = class {
  static {
    __name(this, "SendHabbiconMessageComposer");
  }
  _array = [];
  constructor(conversationId, habbiconId, confirmationId) {
    this._array.push(conversationId);
    this._array.push(habbiconId);
    this._array.push(confirmationId);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
