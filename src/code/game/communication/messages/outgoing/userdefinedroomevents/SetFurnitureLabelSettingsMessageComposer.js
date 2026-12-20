var SetFurnitureLabelSettingsMessageComposer = class {
  static {
    __name(this, "SetFurnitureLabelSettingsMessageComposer");
  }
  _array;
  constructor(furnitureId, color, visibility, alwaysOpen) {
    this._array = [furnitureId | 0, color | 0, visibility | 0, alwaysOpen];
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
