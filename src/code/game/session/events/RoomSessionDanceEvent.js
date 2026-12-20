var RoomSessionDanceEvent = class RoomSessionDanceEvent extends RoomSessionEvent {
  constructor(roomSession, userId, danceStyle, s = false, o = false) {
    super(RoomSessionDanceEvent.DANCE, roomSession, s, o);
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
