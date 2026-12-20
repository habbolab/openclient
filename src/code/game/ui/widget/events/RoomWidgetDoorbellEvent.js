var RoomWidgetDoorbellEvent = class extends RoomWidgetUpdateEvent {
  constructor(type, userName, bubbles = false, cancelable = false) {
    super(type, bubbles, cancelable);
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
