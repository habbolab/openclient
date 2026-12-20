var BanUserWithDurationMessageComposer = class {
  static {
    __name(this, "BanUserWithDurationMessageComposer");
  }
  constructor(userId, banType, roomId = 0) {
    this._userId = userId;
    this._banType = banType;
    this._roomId = roomId;
  }
  _roomId;
  getMessageArray() {
    return [this._userId, this._roomId, this._banType];
  }
  dispose() {}
};
