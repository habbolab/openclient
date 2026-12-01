var SetFurnitureLabelSettingsMessageComposer = class {
  static {
    __name(this, "SetFurnitureLabelSettingsMessageComposer");
  }
  _array;
  constructor(e, t, r, a) {
    this._array = [e | 0, t | 0, r | 0, a];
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
