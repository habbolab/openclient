var ModeratorToolPreferencesMessageParser = class {
  static {
    __name(this, "ModeratorToolPreferencesMessageParser");
  }
  _windowX = 0;
  _windowY = 0;
  _windowWidth = 0;
  _windowHeight = 0;
  get windowX() {
    return this._windowX;
  }
  get windowY() {
    return this._windowY;
  }
  get windowWidth() {
    return this._windowWidth;
  }
  get windowHeight() {
    return this._windowHeight;
  }
  flush() {
    this._windowX = 0;
    this._windowY = 0;
    this._windowWidth = 0;
    this._windowHeight = 0;
    return true;
  }
  parse(e) {
    this._windowX = e.readInteger();
    this._windowY = e.readInteger();
    this._windowWidth = e.readInteger();
    this._windowHeight = e.readInteger();
    return true;
  }
};
