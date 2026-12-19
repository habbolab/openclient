var UserUpdateMessageData = class {
  static {
    __name(this, "UserUpdateMessageData");
  }
  constructor(e, t, r, a, s, o, d, c, f, l, b, _, u, p, m, v) {
    this._r4bf070f206f77c = v;
    this._id = e;
    this._x = t;
    this._y = r;
    this._z = a;
    this._localZ = s;
    this._dir = o;
    this._dirHead = d;
    this._targetX = c;
    this._targetY = f;
    this._targetZ = l;
    this._isMoving = b;
    this._canStandUp = _;
    this._actions = u;
    this._skipPositionUpdate = p;
    this._jumpingPower = m;
  }
  _id;
  _x;
  _y;
  _z;
  _localZ;
  _targetX;
  _targetY;
  _targetZ;
  _dir;
  _dirHead;
  _actions;
  _isMoving;
  _canStandUp;
  _skipPositionUpdate;
  _jumpingPower;
  get id() {
    return this._id;
  }
  get x() {
    return this._x;
  }
  get y() {
    return this._y;
  }
  get z() {
    return this._z;
  }
  get localZ() {
    return this._localZ;
  }
  get targetX() {
    return this._targetX;
  }
  get targetY() {
    return this._targetY;
  }
  get targetZ() {
    return this._targetZ;
  }
  get dir() {
    return this._dir;
  }
  get dirHead() {
    return this._dirHead;
  }
  get isMoving() {
    return this._isMoving;
  }
  get canStandUp() {
    return this._canStandUp;
  }
  get actions() {
    return this._actions.slice();
  }
  get skipPositionUpdate() {
    return this._skipPositionUpdate;
  }
  get jumpingPower() {
    return this._jumpingPower;
  }
};
