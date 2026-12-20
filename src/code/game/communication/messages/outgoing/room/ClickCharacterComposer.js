var ClickCharacterComposer = class {
  static {
    __name(this, "ClickCharacterComposer");
  }
  constructor(characterObjectId) {
    this._characterObjectId = characterObjectId;
  }
  getMessageArray() {
    return [this._characterObjectId];
  }
  dispose() {}
};
