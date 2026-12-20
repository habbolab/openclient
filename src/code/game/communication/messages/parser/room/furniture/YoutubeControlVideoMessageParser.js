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
  parse(wrapper) {
    this._furniId = wrapper.readInteger();
    this._commandId = wrapper.readInteger();
    return true;
  }
};
