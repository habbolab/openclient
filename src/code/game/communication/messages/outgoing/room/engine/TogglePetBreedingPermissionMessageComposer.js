var TogglePetBreedingPermissionMessageComposer = class {
  static {
    __name(this, "TogglePetBreedingPermissionMessageComposer");
  }
  constructor(e) {
    this._petId = e;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
