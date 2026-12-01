var UpdateRoomCategoryAndTradeSettingsComposer = class {
  static {
    __name(this, "UpdateRoomCategoryAndTradeSettingsComposer");
  }
  _array = [];
  constructor(e, t, r) {
    this._array = [e, t, r];
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return this._array == null;
  }
};
