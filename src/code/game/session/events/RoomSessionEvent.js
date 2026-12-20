var RoomSessionEvent = class extends FlashEvent {
  constructor(t, roomSession, openLandingPage = true, s = false, o = false) {
    super(t, s, o);
    this._roomSession = roomSession;
    this._openLandingPage = openLandingPage;
  }
  static {
    __name(this, "RoomSessionEvent");
  }
  static CREATED = "RSE_CREATED";
  static ENDED = "RSE_ENDED";
  static SESSION_ROOM_DATA = "RSE_ROOM_DATA";
  static STARTED = "RSE_STARTED";
  get session() {
    return this._roomSession;
  }
  get openLandingPage() {
    return this._openLandingPage;
  }
};
