var TogglePetBreedingPermissionMessageComposer = class {
  static {
    __name(this, "TogglePetBreedingPermissionMessageComposer");
  }
  constructor(petId) {
    this._petId = petId;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
