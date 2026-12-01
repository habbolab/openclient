var NewMoveTargetEvent = class extends SnowWarGameEvent {
  constructor(t, r, a) {
    super();
    this._humanGameObject = t;
    this._x = r;
    this._y = a;
  }
  static {
    __name(this, "NewMoveTargetEvent");
  }
  dispose() {
    super.dispose();
    this._humanGameObject = null;
  }
  apply(t) {
    this._humanGameObject?.changeMoveTarget(this._x, this._y);
  }
  get humanGameObject() {
    return this._humanGameObject;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
};
