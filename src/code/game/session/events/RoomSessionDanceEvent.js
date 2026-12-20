var RoomSessionDanceEvent = class RoomSessionDanceEvent extends RoomSessionEvent {
  constructor(roomSession, userId, danceStyle, openLandingPage = false, bubbles = false) {
    super(RoomSessionDanceEvent.DANCE, roomSession, openLandingPage, bubbles);
    this._userId = userId;
    this._danceStyle = danceStyle;
  }
  static {
    __name(this, "RoomSessionDanceEvent");
  }
  static DANCE = "RSDE_DANCE";
  get userId() {
    return this._userId;
  }
  get danceStyle() {
    return this._danceStyle;
  }
};
