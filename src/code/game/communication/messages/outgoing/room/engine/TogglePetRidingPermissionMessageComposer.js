var TogglePetRidingPermissionMessageComposer = class {
  static {
    __name(this, "TogglePetRidingPermissionMessageComposer");
  }
  constructor(e) {
    this._petId = e;
  }
  getMessageArray() {
    return [this._petId];
  }
  dispose() {}
};
