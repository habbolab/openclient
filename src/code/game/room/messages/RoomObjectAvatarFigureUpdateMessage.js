var RoomObjectAvatarFigureUpdateMessage = class extends RoomObjectUpdateStateMessage {
  constructor(figure, gender = null, race = null, isRiding = false) {
    super();
    this._figure = figure;
    this._gender = gender;
    this._race = race;
    this._isRiding = isRiding;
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
