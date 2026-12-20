var MountPetMessageComposer = class {
  static {
    __name(this, "MountPetMessageComposer");
  }
  constructor(petId, mounted) {
    this._petId = petId;
    this._mounted = mounted;
  }
  getMessageArray() {
    return [this._petId, this._mounted];
  }
  dispose() {}
};
