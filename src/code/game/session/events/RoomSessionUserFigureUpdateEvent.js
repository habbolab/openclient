var RoomSessionUserFigureUpdateEvent = class RoomSessionUserFigureUpdateEvent extends RoomSessionEvent {
  constructor(t, r, a, s, o, d, c = -1, f = false, l = false) {
    super(RoomSessionUserFigureUpdateEvent.USER_FIGURE, t, f, l);
    this._userId = r;
    this._figure = a;
    this._gender = s;
    this._customInfo = o;
    this._achievementScore = d;
    this._badgesRank = c;
  }
  static {
    __name(this, "RoomSessionUserFigureUpdateEvent");
  }
  static USER_FIGURE = "RSUBE_FIGURE";
  get userId() {
    return this._userId;
  }
  get figure() {
    return this._figure;
  }
  get gender() {
    return this._gender;
  }
  get customInfo() {
    return this._customInfo;
  }
  get achievementScore() {
    return this._achievementScore;
  }
  get badgesRank() {
    return this._badgesRank;
  }
};
