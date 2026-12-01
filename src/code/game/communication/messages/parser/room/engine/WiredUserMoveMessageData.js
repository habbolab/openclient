var WiredUserMoveMessageData = class {
  static {
    __name(this, "WiredUserMoveMessageData");
  }
  _userIndex;
  _source;
  _target;
  _moveType;
  _animationTime;
  _bodyDirection;
  _headDirection;
  _jumpPower;
  constructor(e, t, r, a, s, o, d, c) {
    this._userIndex = e;
    this._source = t;
    this._target = r;
    this._moveType = a;
    this._animationTime = s;
    this._bodyDirection = o;
    this._headDirection = d;
    this._jumpPower = c;
  }
  get userIndex() {
    return this._userIndex;
  }
  get source() {
    return this._source;
  }
  get target() {
    return this._target;
  }
  get moveType() {
    return this._moveType;
  }
  get animationTime() {
    return this._animationTime;
  }
  get bodyDirection() {
    return this._bodyDirection;
  }
  get headDirection() {
    return this._headDirection;
  }
  get jumpPower() {
    return this._jumpPower;
  }
};
