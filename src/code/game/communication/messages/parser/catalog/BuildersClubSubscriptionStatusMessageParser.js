var BuildersClubSubscriptionStatusMessageParser = class {
  static {
    __name(this, "BuildersClubSubscriptionStatusMessageParser");
  }
  secondsLeft = 0;
  furniLimit = 0;
  _maxFurniLimit = 0;
  _secondsLeftWithGrace = 0;
  flush() {
    return true;
  }
  parse(wrapper) {
    this.secondsLeft = wrapper.readInteger();
    this.furniLimit = wrapper.readInteger();
    this._maxFurniLimit = wrapper.readInteger();
    this._secondsLeftWithGrace = wrapper.bytesAvailable ? wrapper.readInteger() : this.secondsLeft;
    return true;
  }
};
