var OpenPetPackageMessageComposer = class {
  static {
    __name(this, "OpenPetPackageMessageComposer");
  }
  constructor(e, t) {
    this._objectId = e;
    this._petName = t;
  }
  getMessageArray() {
    return [this._objectId, this._petName];
  }
  dispose() {}
};
