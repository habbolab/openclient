var TogglePetRidingPermissionMessageComposer = class {
  static {
    __name(this, "TogglePetRidingPermissionMessageComposer");
  }
  constructor(petId) {
    this._petId = petId;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
