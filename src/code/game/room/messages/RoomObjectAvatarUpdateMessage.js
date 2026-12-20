var RoomObjectAvatarUpdateMessage = class extends RoomObjectMoveUpdateMessage {
  constructor(t, r, a, dirHead, canStandUp, baseY, c = Number.NaN, f = false, jumpingPower = Number.NaN) {
    super(t, r, a, c, false, f);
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
