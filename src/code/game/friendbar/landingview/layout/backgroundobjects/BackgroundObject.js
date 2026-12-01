var BackgroundObject = class {
  constructor(e, t, r, a, s, o = false) {
    this._id = e;
    this._events = r;
    this._window = t;
    this._sprite = a.getXmlWindow(o ? "moving_object" : "moving_object_floating");
    if (this._sprite) {
      t.addChild(this._sprite);
    }
  }
  static {
    __name(this, "BackgroundObject");
  }
  _window;
  _sprite;
  get disposed() {
    return this._window == null;
  }
  dispose() {
    this._window = null;
    this._sprite = null;
  }
  get sprite() {
    return this._sprite;
  }
  set sprite(e) {
    this._sprite = e;
  }
  get window() {
    return this._window;
  }
  set window(e) {
    this._window = e;
  }
  get events() {
    return this._events;
  }
  get id() {
    return this._id;
  }
  update(e) {}
};
