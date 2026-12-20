var RoomObjectAvatarUpdateMessage = class extends RoomObjectMoveUpdateMessage {
  constructor(
    loc,
    targetLoc,
    dir,
    dirHead,
    canStandUp,
    baseY,
    animationTime = Number.NaN,
    skipPositionUpdate = false,
    jumpingPower = Number.NaN,
  ) {
    super(loc, targetLoc, dir, animationTime, false, skipPositionUpdate);
    this._dirHead = dirHead;
    this._canStandUp = canStandUp;
    this._baseY = baseY;
    this._jumpingPower = jumpingPower;
  }
  static {
    __name(this, "RoomObjectAvatarUpdateMessage");
  }
  get dirHead() {
    return this._dirHead;
  }
  get canStandUp() {
    return this._canStandUp;
  }
  get baseY() {
    return this._baseY;
  }
  get jumpingPower() {
    return this._jumpingPower;
  }
};
