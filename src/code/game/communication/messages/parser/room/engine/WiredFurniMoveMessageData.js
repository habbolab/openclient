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
  constructor(furniId, source, target, animationTime, rotation, overshootingDistance, curveStrength) {
    this._furniId = furniId;
    this._source = source;
    this._target = target;
    this._animationTime = animationTime;
    this._rotation = rotation;
    this._overshootingDistance = overshootingDistance;
    this._curveStrength = curveStrength;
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
