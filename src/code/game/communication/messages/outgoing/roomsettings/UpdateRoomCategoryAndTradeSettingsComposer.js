var UpdateRoomCategoryAndTradeSettingsComposer = class {
  static {
    __name(this, "UpdateRoomCategoryAndTradeSettingsComposer");
  }
  _array = [];
  constructor(roomId, categoryId, tradeMode) {
    this._array = [roomId, categoryId, tradeMode];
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
