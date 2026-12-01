var BanUserWithDurationMessageComposer = class {
  static {
    __name(this, "BanUserWithDurationMessageComposer");
  }
  constructor(e, t, r = 0) {
    this._userId = e;
    this._banType = t;
    this._roomId = r;
  }
  _roomId;
  getMessageArray() {
    return [this._userId, this._roomId, this._banType];
  }
  dispose() {}
};
