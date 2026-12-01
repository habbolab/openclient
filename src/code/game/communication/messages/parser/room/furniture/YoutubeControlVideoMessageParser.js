var YoutubeControlVideoMessageParser = class {
  static {
    __name(this, "YoutubeControlVideoMessageParser");
  }
  _furniId = 0;
  _commandId = 0;
  get furniId() {
    return this._furniId;
  }
  get commandId() {
    return this._commandId;
  }
  flush() {
    return true;
  }
  parse(e) {
    this._furniId = e.readInteger();
    this._commandId = e.readInteger();
    return true;
  }
};
