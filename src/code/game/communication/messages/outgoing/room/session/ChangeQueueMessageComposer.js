var ChangeQueueMessageComposer = class {
  static {
    __name(this, "ChangeQueueMessageComposer");
  }
  constructor(targetQueue) {
    this._targetQueue = targetQueue;
  }
  get disposed() {
    return true;
  }
  getMessageArray() {
    return [this._targetQueue];
  }
  dispose() {}
};
