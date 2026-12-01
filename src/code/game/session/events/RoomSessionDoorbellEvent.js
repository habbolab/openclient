var RoomSessionDoorbellEvent = class extends RoomSessionEvent {
  constructor(t, r, a, s = false, o = false) {
    super(t, r, s, o);
    this._userName = a;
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
