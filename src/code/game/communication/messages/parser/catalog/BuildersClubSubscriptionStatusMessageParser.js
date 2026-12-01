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
  parse(e) {
    this.secondsLeft = e.readInteger();
    this.furniLimit = e.readInteger();
    this._maxFurniLimit = e.readInteger();
    this._secondsLeftWithGrace = e.bytesAvailable ? e.readInteger() : this.secondsLeft;
    return true;
  }
};
