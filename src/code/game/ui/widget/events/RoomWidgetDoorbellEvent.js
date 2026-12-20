var RoomWidgetDoorbellEvent = class extends RoomWidgetUpdateEvent {
  constructor(t, userName, a = false, s = false) {
    super(t, a, s);
    this._userName = userName;
  }
  static {
    __name(this, "RoomWidgetDoorbellEvent");
  }
  static RINGING = "RWDE_RINGING";
  static REJECTED = "RWDE_REJECTED";
  static ACCEPTED = "RWDE_ACCEPTED";
  get userName() {
    return this._userName;
  }
};
