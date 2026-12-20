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
  parse(wrapper) {
    this._numGifts = wrapper.readInteger();
    return true;
  }
};
