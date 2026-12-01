var RoomObjectMoveUpdateMessage = class extends RoomObjectUpdateMessage {
  constructor(t, r, a, s = Number.NaN, o = false, d = false, c = Number.NaN, f = Number.NaN) {
    super(t, a);
    this._targetLoc = r;
    this._animationTime = s;
    this._isSlideUpdate = o;
    this._skipPositionUpdate = d;
    this._overshootAnimationTime = c;
    this._curveStrength = f;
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
