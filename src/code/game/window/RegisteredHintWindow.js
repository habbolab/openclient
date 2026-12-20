var RegisteredHintWindow = class {
  constructor(window, key, style) {
    this._window = window;
    this._key = key;
    this._style = style;
  }
  static {
    __name(this, "RegisteredHintWindow");
  }
  get window() {
    return this._window;
  }
  set window(window) {
    this._window = window;
  }
  get key() {
    return this._key;
  }
  set key(key) {
    this._key = key;
  }
  get style() {
    return this._style;
  }
  set style(style) {
    this._style = style;
  }
};
