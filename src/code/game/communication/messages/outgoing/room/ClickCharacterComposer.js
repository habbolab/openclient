var ClickCharacterComposer = class {
  static {
    __name(this, "ClickCharacterComposer");
  }
  constructor(e) {
    this._characterObjectId = e;
  }
  getMessageArray() {
    return [this._characterObjectId];
  }
  dispose() {}
};
