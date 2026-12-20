var OpenPetPackageMessageComposer = class {
  static {
    __name(this, "OpenPetPackageMessageComposer");
  }
  constructor(objectId, petName) {
    this._objectId = objectId;
    this._petName = petName;
  }
  getMessageArray() {
    return [this._objectId, this._petName];
  }
  dispose() {}
};
