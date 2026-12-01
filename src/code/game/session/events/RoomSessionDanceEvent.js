var RoomSessionDanceEvent = class RoomSessionDanceEvent extends RoomSessionEvent {
  constructor(t, r, a, s = false, o = false) {
    super(RoomSessionDanceEvent.DANCE, t, s, o);
    this._userId = r;
    this._danceStyle = a;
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
