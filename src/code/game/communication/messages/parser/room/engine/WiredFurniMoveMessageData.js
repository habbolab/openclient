var WiredFurniMoveMessageData = class {
  static {
    __name(this, "WiredFurniMoveMessageData");
  }
  _furniId;
  _source;
  _target;
  _animationTime;
  _rotation;
  _overshootingDistance;
  _curveStrength;
  constructor(e, t, r, a, s, o, d) {
    this._furniId = e;
    this._source = t;
    this._target = r;
    this._animationTime = a;
    this._rotation = s;
    this._overshootingDistance = o;
    this._curveStrength = d;
  }
  get furniId() {
    return this._furniId;
  }
  get source() {
    return this._source;
  }
  get target() {
    return this._target;
  }
  get animationTime() {
    return this._animationTime;
  }
  get rotation() {
    return this._rotation;
  }
  get overshootingDistance() {
    return this._overshootingDistance;
  }
  get curveStrength() {
    return this._curveStrength;
  }
};
