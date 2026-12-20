var RoomSessionDoorbellEvent = class extends RoomSessionEvent {
  constructor(t, roomSession, userName, s = false, o = false) {
    super(t, roomSession, s, o);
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
