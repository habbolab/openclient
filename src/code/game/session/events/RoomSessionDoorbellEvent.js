var RoomSessionDoorbellEvent = class extends RoomSessionEvent {
  constructor(type, roomSession, userName, openLandingPage = false, bubbles = false) {
    super(type, roomSession, openLandingPage, bubbles);
    this._userName = userName;
  }
  static {
    __name(this, "RoomSessionDoorbellEvent");
  }
  static DOORBELL = "RSDE_DOORBELL";
  static REJECTED = "RSDE_REJECTED";
  static ACCEPTED = "RSDE_ACCEPTED";
  get userName() {
    return this._userName;
  }
};
