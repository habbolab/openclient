var RoomRatingMessageParser = class {
  static {
    __name(this, "RoomRatingMessageParser");
  }
  _rating = 0;
  _canRate = false;
  flush() {
    return true;
  }
  parse(wrapper) {
    this._rating = wrapper.readInteger();
    this._canRate = wrapper.readBoolean();
    return true;
  }
  get rating() {
    return this._rating;
  }
  get canRate() {
    return this._canRate;
  }
};
