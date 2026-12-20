var BackgroundObject = class {
  constructor(id, window, events, landingView, parameters, moving = false) {
    this._id = id;
    this._events = events;
    this._window = window;
    this._sprite = landingView.getXmlWindow(moving ? "moving_object" : "moving_object_floating");
    if (this._sprite) {
      window.addChild(this._sprite);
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
  set sprite(sprite) {
    this._sprite = sprite;
  }
  get window() {
    return this._window;
  }
  set window(window) {
    this._window = window;
  }
  get events() {
    return this._events;
  }
  get id() {
    return this._id;
  }
  update(deltaTime) {}
};
