var RoomRatingMessageParser = class {
  static {
    __name(this, "RoomRatingMessageParser");
  }
  _rating = 0;
  _canRate = false;
  flush() {
    return true;
  }
  parse(e) {
    this._rating = e.readInteger();
    this._canRate = e.readBoolean();
    return true;
  }
  get rating() {
    return this._rating;
  }
  get canRate() {
    return this._canRate;
  }
};
