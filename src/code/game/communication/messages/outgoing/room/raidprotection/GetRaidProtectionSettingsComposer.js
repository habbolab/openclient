var GetRaidProtectionSettingsComposer = class {
  static {
    __name(this, "GetRaidProtectionSettingsComposer");
  }
  _array = [];
  constructor(roomId) {
    this._array.push(roomId);
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array === null;
  }
};
