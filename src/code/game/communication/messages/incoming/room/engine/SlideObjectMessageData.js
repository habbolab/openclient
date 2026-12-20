var SlideObjectMessageData = class {
  static {
    __name(this, "SlideObjectMessageData");
  }
  static MOVE_TYPE_MOVE = "mv";
  static MOVE_TYPE_SLIDE = "sld";
  _id;
  _loc;
  _target;
  _moveType;
  _readOnly = false;
  constructor(id, loc, target, moveType = null) {
    this._id = id;
    this._loc = loc;
    this._target = target;
    this._moveType = moveType;
  }
  setReadOnly() {
    this._readOnly = true;
  }
  get id() {
    return this._id;
  }
  get loc() {
    return this._loc;
  }
  set loc(loc) {
    if (!this._readOnly) {
      this._loc = loc;
    }
  }
  get target() {
    return this._target;
  }
  set target(target) {
    if (!this._readOnly) {
      this._target = target;
    }
  }
  get moveType() {
    return this._moveType;
  }
  set moveType(moveType) {
    if (!this._readOnly) {
      this._moveType = moveType;
    }
  }
};
