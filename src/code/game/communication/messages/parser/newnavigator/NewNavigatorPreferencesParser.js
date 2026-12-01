var NewNavigatorPreferencesParser = class {
  static {
    __name(this, "NewNavigatorPreferencesParser");
  }
  _windowX = 0;
  _windowY = 0;
  _windowWidth = 0;
  _windowHeight = 0;
  _leftPaneHidden = false;
  _resultsMode = 0;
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
  get leftPaneHidden() {
    return this._leftPaneHidden;
  }
  get resultsMode() {
    return this._resultsMode;
  }
  flush() {
    this._windowX = 0;
    this._windowY = 0;
    this._windowWidth = 0;
    this._windowHeight = 0;
    this._leftPaneHidden = false;
    this._resultsMode = 0;
    return true;
  }
  parse(e) {
    this._windowX = e.readInteger();
    this._windowY = e.readInteger();
    this._windowWidth = e.readInteger();
    this._windowHeight = e.readInteger();
    this._leftPaneHidden = e.readBoolean();
    this._resultsMode = e.readInteger();
    return true;
  }
};
