var RoomObjectAvatarFigureUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(t, r = null, a = null, s = false) {
    super();
    this._figure = t;
    this._gender = r;
    this._race = a;
    this._isRiding = s;
  }
  static {
    __name(this, "RoomObjectAvatarFigureUpdateMessage");
  }
  get figure() {
    return this._figure;
  }
  get gender() {
    return this._gender;
  }
  get race() {
    return this._race;
  }
  get isRiding() {
    return this._isRiding;
  }
};
