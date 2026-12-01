var PresentOpenMessageComposer = class {
  static {
    __name(this, "PresentOpenMessageComposer");
  }
  constructor(e) {
    this._objectId = e;
  }
  getMessageArray() {
    return [this._objectId];
  }
  dispose() {}
};
