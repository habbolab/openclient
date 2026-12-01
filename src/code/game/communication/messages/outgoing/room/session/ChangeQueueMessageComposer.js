var ChangeQueueMessageComposer = class {
  static {
    __name(this, "ChangeQueueMessageComposer");
  }
  constructor(e) {
    this._targetQueue = e;
  }
  get disposed() {
    return true;
  }
  getMessageArray() {
    return [this._targetQueue];
  }
  dispose() {}
};
