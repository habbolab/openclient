var RoomObjectMoveUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(
    loc,
    targetLoc,
    dir,
    animationTime = Number.NaN,
    isSlideUpdate = false,
    skipPositionUpdate = false,
    overshootAnimationTime = Number.NaN,
    curveStrength = Number.NaN,
  ) {
    super(loc, dir);
    this._targetLoc = targetLoc;
    this._animationTime = animationTime;
    this._isSlideUpdate = isSlideUpdate;
    this._skipPositionUpdate = skipPositionUpdate;
    this._overshootAnimationTime = overshootAnimationTime;
    this._curveStrength = curveStrength;
  }
  static {
    __name(this, "RoomObjectMoveUpdateMessage");
  }
  get targetLoc() {
    return this._targetLoc ?? this.loc;
  }
  get realTargetLoc() {
    return this._targetLoc;
  }
  get isSlideUpdate() {
    return this._isSlideUpdate;
  }
  get animationTime() {
    return this._animationTime;
  }
  get skipPositionUpdate() {
    return this._skipPositionUpdate;
  }
  get overshootAnimationTime() {
    return this._overshootAnimationTime;
  }
  get curveStrength() {
    return this._curveStrength;
  }
};
