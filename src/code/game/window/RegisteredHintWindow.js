var RegisteredHintWindow = class {
  constructor(e, t, r) {
    this._window = e;
    this._key = t;
    this._style = r;
  }
  static {
    __name(this, "RegisteredHintWindow");
  }
  get window() {
    return this._window;
  }
  set window(e) {
    this._window = e;
  }
  get key() {
    return this._key;
  }
  set key(e) {
    this._key = e;
  }
  get style() {
    return this._style;
  }
  set style(e) {
    this._style = e;
  }
};
