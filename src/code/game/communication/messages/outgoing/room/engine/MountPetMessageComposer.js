var MountPetMessageComposer = class {
  static {
    __name(this, "MountPetMessageComposer");
  }
  constructor(e, t) {
    this._petId = e;
    this._mounted = t;
  }
  getMessageArray() {
    return [this._petId, this._mounted];
  }
  dispose() {}
};
