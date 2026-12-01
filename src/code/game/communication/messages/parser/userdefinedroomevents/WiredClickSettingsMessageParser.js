var WiredClickSettingsMessageParser = class {
  static {
    __name(this, "WiredClickSettingsMessageParser");
  }
  _furniOption = 0;
  _userOption = 0;
  flush() {
    this._userOption = 0;
    this._furniOption = 0;
    return true;
  }
  parse(e) {
    this._userOption = e.readInteger();
    this._furniOption = e.readInteger();
    return true;
  }
  get userOption() {
    return this._userOption;
  }
  get furniOption() {
    return this._furniOption;
  }
};
