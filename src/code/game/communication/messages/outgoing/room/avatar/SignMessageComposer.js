var SignMessageComposer = class {
  static {
    __name(this, "SignMessageComposer");
  }
  constructor(e) {
    this._signId = e;
  }
  getMessageArray() {
    return [this._signId];
  }
  dispose() {}
};
