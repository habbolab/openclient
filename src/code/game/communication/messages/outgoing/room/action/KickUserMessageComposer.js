var KickUserMessageComposer = class {
  static {
    __name(this, "KickUserMessageComposer");
  }
  constructor(e) {
    this._userId = e;
  }
  getMessageArray() {
    return [this._userId];
  }
  dispose() {}
};
