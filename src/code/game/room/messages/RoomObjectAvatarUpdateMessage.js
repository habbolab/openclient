var RoomObjectAvatarUpdateMessage = class extends RoomObjectMoveUpdateMessage {
  constructor(t, r, a, s, o, d, c = Number.NaN, f = false, l = Number.NaN) {
    super(t, r, a, c, false, f);
    this._dirHead = s;
    this._canStandUp = o;
    this._baseY = d;
    this._jumpingPower = l;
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
