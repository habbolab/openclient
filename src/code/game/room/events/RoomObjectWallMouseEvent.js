var RoomObjectWallMouseEvent = class extends RoomObjectMouseEvent {
  constructor(
    t,
    roomObject,
    a,
    s,
    o,
    d,
    c,
    f,
    direction,
    b = false,
    _ = false,
    u = false,
    p = false,
    m = false,
    v = false,
  ) {
    super(t, roomObject, a, b, _, u, p, m, v);
    this._x = c;
    this._y = f;
    this._direction = direction;
    this._wallLocationVector = new Vector3d();
    this._wallLocationVector.assign(s);
    this._wallWidth = new Vector3d();
    this._wallWidth.assign(o);
    this._wallHeight = new Vector3d();
    this._wallHeight.assign(d);
  }
  static {
    __name(this, "RoomObjectWallMouseEvent");
  }
  _wallLocationVector;
  _wallWidth;
  _wallHeight;
  get wallLocation() {
    return this._wallLocationVector;
  }
  get wallWidth() {
    return this._wallWidth;
  }
  get wallHeight() {
    return this._wallHeight;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get direction() {
    return this._direction;
  }
};
