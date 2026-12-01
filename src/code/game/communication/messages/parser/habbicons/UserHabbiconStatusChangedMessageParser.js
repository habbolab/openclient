var UserHabbiconStatusChangedMessageParser = class {
  static {
    __name(this, "UserHabbiconStatusChangedMessageParser");
  }
  _habbiconId = 0;
  _habbiconState = 0;
  get habbiconId() {
    return this._habbiconId;
  }
  get habbiconState() {
    return this._habbiconState;
  }
  flush() {
    this._habbiconId = 0;
    this._habbiconState = 0;
    return true;
  }
  parse(e) {
    this._habbiconId = e.readInteger();
    this._habbiconState = e.readInteger();
    return true;
  }
};
