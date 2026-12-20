var KickUserMessageComposer = class {
  static {
    __name(this, "KickUserMessageComposer");
  }
  constructor(userId) {
    this._userId = userId;
  }
  getMessageArray() {
    return [this._userId];
  }
  dispose() {}
};
