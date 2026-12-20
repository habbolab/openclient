var SignMessageComposer = class {
  static {
    __name(this, "SignMessageComposer");
  }
  constructor(signId) {
    this._signId = signId;
  }
  getMessageArray() {
    return [this._signId];
  }
  dispose() {}
};
