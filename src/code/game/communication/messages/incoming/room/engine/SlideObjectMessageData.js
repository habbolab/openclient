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
  constructor(e, t, r, a = null) {
    this._id = e;
    this._loc = t;
    this._target = r;
    this._moveType = a;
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
  set loc(e) {
    if (!this._readOnly) {
      this._loc = e;
    }
  }
  get target() {
    return this._target;
  }
  set target(e) {
    if (!this._readOnly) {
      this._target = e;
    }
  }
  get moveType() {
    return this._moveType;
  }
  set moveType(e) {
    if (!this._readOnly) {
      this._moveType = e;
    }
  }
};
