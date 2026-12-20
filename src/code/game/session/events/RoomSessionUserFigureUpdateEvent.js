var RoomSessionUserFigureUpdateEvent = class RoomSessionUserFigureUpdateEvent extends RoomSessionEvent {
  constructor(
    roomSession,
    userId,
    figure,
    gender,
    customInfo,
    achievementScore,
    badgesRank = -1,
    openLandingPage = false,
    bubbles = false,
  ) {
    super(RoomSessionUserFigureUpdateEvent.USER_FIGURE, roomSession, openLandingPage, bubbles);
    this._userId = userId;
    this._figure = figure;
    this._gender = gender;
    this._customInfo = customInfo;
    this._achievementScore = achievementScore;
    this._badgesRank = badgesRank;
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
