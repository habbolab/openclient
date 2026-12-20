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
  constructor(userIndex, source, target, moveType, animationTime, bodyDirection, headDirection, jumpPower) {
    this._userIndex = userIndex;
    this._source = source;
    this._target = target;
    this._moveType = moveType;
    this._animationTime = animationTime;
    this._bodyDirection = bodyDirection;
    this._headDirection = headDirection;
    this._jumpPower = jumpPower;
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
