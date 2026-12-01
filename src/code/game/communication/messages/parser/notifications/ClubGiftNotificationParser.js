var ClubGiftNotificationParser = class {
  static {
    __name(this, "ClubGiftNotificationParser");
  }
  _numGifts = 0;
  get numGifts() {
    return this._numGifts;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._numGifts = e.readInteger();
    return true;
  }
};
