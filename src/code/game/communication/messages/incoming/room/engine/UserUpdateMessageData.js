var UserUpdateMessageData = class {
  static {
    __name(this, "UserUpdateMessageData");
  }
  constructor(
    id,
    x,
    y,
    z,
    localZ,
    dir,
    dirHead,
    targetX,
    targetY,
    targetZ,
    isMoving,
    canStandUp,
    actions,
    skipPositionUpdate,
    jumpingPower,
    r4bf070f206f77c,
  ) {
    this._r4bf070f206f77c = r4bf070f206f77c;
    this._id = id;
    this._x = x;
    this._y = y;
    this._z = z;
    this._localZ = localZ;
    this._dir = dir;
    this._dirHead = dirHead;
    this._targetX = targetX;
    this._targetY = targetY;
    this._targetZ = targetZ;
    this._isMoving = isMoving;
    this._canStandUp = canStandUp;
    this._actions = actions;
    this._skipPositionUpdate = skipPositionUpdate;
    this._jumpingPower = jumpingPower;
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
